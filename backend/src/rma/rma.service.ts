import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { RmaReason, RmaStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRmaDto, UpdateRmaCrmDto } from './dto/rma.dto';

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-()]/g, '').replace(/^0/, '+92');
}

@Injectable()
export class RmaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async createRma(dto: CreateRmaDto, user?: AuthUser) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber: dto.orderNumber.trim().toUpperCase() },
    });
    if (!order) throw new NotFoundException('Order not found');

    const cleanReq = normalizePhone(dto.customerPhone);
    const cleanStored = normalizePhone(order.customerPhone);
    if (!cleanStored.endsWith(cleanReq.slice(-7))) {
      throw new BadRequestException('Order number and phone number do not match');
    }

    // Enforce configurable return window (default 7 days from delivery)
    const windowSetting = await this.prisma.storeSetting.findUnique({
      where: { key: 'return_window_days' },
    });
    const maxDays = windowSetting ? Number(windowSetting.value) || 7 : 7;
    const referenceDate = order.deliveredAt ?? order.createdAt;
    const elapsedDays = (Date.now() - referenceDate.getTime()) / (1000 * 3600 * 24);
    if (elapsedDays > maxDays) {
      throw new BadRequestException(
        `Return/exchange window (${maxDays} days) has expired for order ${order.orderNumber}`,
      );
    }

    const storePaysReasons: RmaReason[] = [RmaReason.DEFECTIVE, RmaReason.WRONG_ITEM];
    const returnShippingPaidBy = storePaysReasons.includes(dto.reason) ? 'store' : 'customer';

    const rmaNumber = `RMA-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const rma = await this.prisma.rmaRequest.create({
      data: {
        rmaNumber,
        orderId: order.id,
        userId: user?.sub ?? order.userId,
        customerPhone: order.customerPhone,
        requestType: dto.requestType,
        reason: dto.reason,
        requestedSize: dto.requestedSize,
        requestedColor: dto.requestedColor,
        refundMethod: dto.refundMethod ?? 'store_credit',
        bankDetails: dto.bankDetails,
        evidenceNote: dto.evidenceNote,
        returnShippingPaidBy,
      },
      include: { order: true },
    });

    await this.audit.log({
      actorId: user?.sub ?? null,
      actorEmail: order.customerEmail,
      action: 'RMA_SUBMITTED',
      entityType: 'RmaRequest',
      entityId: rma.id,
      details: { rmaNumber, orderNumber: order.orderNumber, reason: dto.reason },
    });

    return rma;
  }

  async listRmaCrm(status?: RmaStatus) {
    return this.prisma.rmaRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { order: { include: { items: true } }, user: { select: { id: true, name: true, email: true, segment: true } } },
    });
  }

  async updateRmaCrm(id: string, dto: UpdateRmaCrmDto, actor: AuthUser) {
    const existing = await this.prisma.rmaRequest.findUnique({
      where: { id },
      include: { order: true },
    });
    if (!existing) throw new NotFoundException('RMA request not found');

    const updated = await this.prisma.$transaction(async (tx) => {
      if (
        dto.issueStoreCredit &&
        dto.status === RmaStatus.COMPLETED &&
        existing.userId &&
        (dto.creditAmountPkr ?? existing.order.subtotalPkr) > 0
      ) {
        const credit = dto.creditAmountPkr ?? existing.order.subtotalPkr;
        await tx.user.update({
          where: { id: existing.userId },
          data: { storeCreditPkr: { increment: credit } },
        });
      }

      return tx.rmaRequest.update({
        where: { id },
        data: {
          status: dto.status,
          adminNotes: dto.adminNotes ?? existing.adminNotes,
        },
        include: { order: true },
      });
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'RMA_UPDATED_CRM',
      entityType: 'RmaRequest',
      entityId: id,
      details: {
        rmaNumber: existing.rmaNumber,
        toStatus: dto.status,
        issuedCredit: Boolean(dto.issueStoreCredit),
      },
    });
    return updated;
  }
}
