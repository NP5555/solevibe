import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DiscountType, OrderStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderCrmDto } from './dto/orders.dto';

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, '').replace(/^0/, '+92');
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private async getNumericSetting(key: string, fallback: number): Promise<number> {
    const row = await this.prisma.storeSetting.findUnique({ where: { key } });
    const parsed = row ? Number(row.value) : NaN;
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  async createOrder(dto: CreateOrderDto, user?: AuthUser) {
    const freeThreshold = await this.getNumericSetting('free_shipping_threshold_pkr', 3500);
    const stdShipping = await this.getNumericSetting('standard_shipping_fee_pkr', 200);
    const codFeeSetting = await this.getNumericSetting('cod_handling_fee_pkr', 100);

    return this.prisma.$transaction(async (tx) => {
      let subtotalPkr = 0;
      const lineItems: Array<{
        productId: string;
        variantId: string;
        productName: string;
        sku: string;
        color: string;
        size: string;
        qty: number;
        unitPricePkr: number;
        costPkr: number;
      }> = [];

      for (const reqItem of dto.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: reqItem.variantId },
          include: { product: true },
        });
        if (!variant || !variant.isActive || !variant.product.isActive) {
          throw new BadRequestException(`Selected variant ${reqItem.variantId} is unavailable`);
        }
        if (variant.stockQty < reqItem.qty) {
          throw new BadRequestException(
            `Insufficient stock for ${variant.product.name} (${variant.color}, EU ${variant.size}). Available: ${variant.stockQty}`,
          );
        }

        const unitPrice = variant.priceOverridePkr ?? variant.product.pricePkr;
        subtotalPkr += unitPrice * reqItem.qty;

        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stockQty: { decrement: reqItem.qty } },
        });

        lineItems.push({
          productId: variant.productId,
          variantId: variant.id,
          productName: variant.product.name,
          sku: variant.sku,
          color: variant.color,
          size: variant.size,
          qty: reqItem.qty,
          unitPricePkr: unitPrice,
          costPkr: variant.product.costPkr,
        });
      }

      let discountPkr = 0;
      let appliedCoupon: string | null = null;
      if (dto.couponCode?.trim()) {
        const code = dto.couponCode.trim().toUpperCase();
        const coupon = await tx.coupon.findUnique({ where: { code } });
        if (!coupon || !coupon.isActive || coupon.usedCount >= coupon.maxUses) {
          throw new BadRequestException('Coupon is invalid or expired');
        }
        if (coupon.expiresAt && coupon.expiresAt < new Date()) {
          throw new BadRequestException('Coupon has expired');
        }
        if (subtotalPkr < coupon.minOrderPkr) {
          throw new BadRequestException(`Minimum order for ${code} is PKR ${coupon.minOrderPkr}`);
        }
        discountPkr =
          coupon.discountType === DiscountType.PERCENT
            ? Math.round((subtotalPkr * coupon.value) / 100)
            : coupon.value;
        discountPkr = Math.min(discountPkr, subtotalPkr);
        appliedCoupon = code;
        await tx.coupon.update({ where: { id: coupon.id }, data: { usedCount: { increment: 1 } } });
      }

      const discountedSubtotal = Math.max(0, subtotalPkr - discountPkr);
      const shippingFeePkr = discountedSubtotal >= freeThreshold ? 0 : stdShipping;
      const codFeePkr = dto.paymentMethod === PaymentMethod.COD ? codFeeSetting : 0;

      let storeCreditUsedPkr = 0;
      if (dto.useStoreCredit && user) {
        const dbUser = await tx.user.findUnique({ where: { id: user.sub } });
        if (dbUser && dbUser.storeCreditPkr > 0) {
          const preCreditTotal = discountedSubtotal + shippingFeePkr + codFeePkr;
          storeCreditUsedPkr = Math.min(dbUser.storeCreditPkr, preCreditTotal);
          if (storeCreditUsedPkr > 0) {
            await tx.user.update({
              where: { id: dbUser.id },
              data: { storeCreditPkr: { decrement: storeCreditUsedPkr } },
            });
          }
        }
      }

      const totalPkr = Math.max(
        0,
        discountedSubtotal + shippingFeePkr + codFeePkr - storeCreditUsedPkr,
      );

      const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const randTag = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `SV-${dateTag}-${randTag}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.sub ?? null,
          customerName: dto.customerName.trim(),
          customerEmail: dto.customerEmail.trim().toLowerCase(),
          customerPhone: normalizePhone(dto.customerPhone),
          city: dto.city.trim(),
          address: dto.address.trim(),
          paymentMethod: dto.paymentMethod,
          paymentStatus:
            dto.paymentMethod === PaymentMethod.CARD_ONLINE
              ? PaymentStatus.PAID
              : dto.paymentMethod === PaymentMethod.BACS
                ? PaymentStatus.PENDING_VERIFICATION
                : PaymentStatus.UNPAID,
          orderStatus:
            dto.paymentMethod === PaymentMethod.COD
              ? OrderStatus.PENDING_COD_CONFIRM
              : OrderStatus.CONFIRMED,
          subtotalPkr,
          shippingFeePkr,
          codFeePkr,
          discountPkr,
          storeCreditUsedPkr,
          totalPkr,
          couponCode: appliedCoupon,
          allowToOpen: true,
          notes: dto.notes?.trim() ?? null,
          items: { create: lineItems },
        },
        include: { items: true },
      });

      await this.audit.log({
        actorId: user?.sub ?? null,
        actorEmail: dto.customerEmail,
        action: 'ORDER_CREATED',
        entityType: 'Order',
        entityId: order.id,
        details: { orderNumber, totalPkr, paymentMethod: dto.paymentMethod },
      });

      return order;
    });
  }

  async trackOrder(orderNumber: string, phone: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim().toUpperCase() },
      include: { items: true, rmaRequests: { orderBy: { createdAt: 'desc' } } },
    });
    if (!order) throw new NotFoundException('Order not found');
    const cleanReq = normalizePhone(phone);
    const cleanStored = normalizePhone(order.customerPhone);
    if (!cleanStored.endsWith(cleanReq.slice(-7))) {
      throw new NotFoundException('Order number and phone number do not match');
    }
    return order;
  }

  async listOrdersCrm(status?: OrderStatus, search?: string) {
    return this.prisma.order.findMany({
      where: {
        ...(status ? { orderStatus: status } : {}),
        ...(search
          ? {
              OR: [
                { orderNumber: { contains: search, mode: 'insensitive' } },
                { customerName: { contains: search, mode: 'insensitive' } },
                { customerPhone: { contains: search, mode: 'insensitive' } },
                { city: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: { items: true, rmaRequests: true },
      take: 100,
    });
  }

  async updateOrderCrm(id: string, dto: UpdateOrderCrmDto, actor: AuthUser) {
    const existing = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) throw new NotFoundException('Order not found');

    const restoringStatuses: OrderStatus[] = [OrderStatus.CANCELLED, OrderStatus.RTO];
    const shouldRestock =
      dto.orderStatus &&
      restoringStatuses.includes(dto.orderStatus) &&
      !restoringStatuses.includes(existing.orderStatus);

    const updated = await this.prisma.$transaction(async (tx) => {
      if (shouldRestock) {
        for (const item of existing.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stockQty: { increment: item.qty } },
            });
          }
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          ...dto,
          deliveredAt:
            dto.orderStatus === OrderStatus.DELIVERED && !existing.deliveredAt
              ? new Date()
              : existing.deliveredAt,
        },
        include: { items: true, rmaRequests: true },
      });
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'ORDER_UPDATED_CRM',
      entityType: 'Order',
      entityId: id,
      details: {
        orderNumber: existing.orderNumber,
        fromStatus: existing.orderStatus,
        toStatus: updated.orderStatus,
        restocked: shouldRestock,
      },
    });
    return updated;
  }
}
