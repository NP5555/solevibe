import { Injectable } from '@nestjs/common';
import { OrderStatus, RmaStatus, TicketStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getOverview() {
    const [orders, variants, openRmas, openTickets, customersCount, productsCount, auditLogs] =
      await Promise.all([
        this.prisma.order.findMany({ include: { items: true } }),
        this.prisma.productVariant.findMany({
          where: { isActive: true },
          include: { product: { select: { name: true, skuPrefix: true } } },
        }),
        this.prisma.rmaRequest.count({
          where: { status: { in: [RmaStatus.SUBMITTED, RmaStatus.APPROVED, RmaStatus.IN_TRANSIT] } },
        }),
        this.prisma.supportTicket.count({
          where: { status: { in: [TicketStatus.OPEN, TicketStatus.IN_PROGRESS] } },
        }),
        this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
        this.prisma.product.count({ where: { isActive: true } }),
        this.audit.listRecent(25),
      ]);

    const activeOrders = orders.filter(
      (o) => o.orderStatus !== OrderStatus.CANCELLED && o.orderStatus !== OrderStatus.RTO,
    );
    const totalRevenuePkr = activeOrders.reduce((s, o) => s + o.totalPkr, 0);
    const totalCostPkr = activeOrders.reduce(
      (s, o) => s + o.items.reduce((isum, i) => isum + i.costPkr * i.qty, 0),
      0,
    );
    const grossMarginPkr = totalRevenuePkr - totalCostPkr;
    const pendingCodCount = orders.filter(
      (o) => o.orderStatus === OrderStatus.PENDING_COD_CONFIRM,
    ).length;
    const rtoCount = orders.filter((o) => o.orderStatus === OrderStatus.RTO).length;
    const rtoRatePct = orders.length > 0 ? Number(((rtoCount / orders.length) * 100).toFixed(1)) : 0;

    const lowStockVariants = variants
      .filter((v) => v.stockQty <= v.lowStockThreshold)
      .slice(0, 20)
      .map((v) => ({
        id: v.id,
        sku: v.sku,
        productName: v.product.name,
        color: v.color,
        size: v.size,
        stockQty: v.stockQty,
        lowStockThreshold: v.lowStockThreshold,
      }));

    return {
      kpis: {
        totalRevenuePkr,
        grossMarginPkr,
        totalOrders: orders.length,
        pendingCodCount,
        openRmas,
        openTickets,
        customersCount,
        productsCount,
        lowStockCount: lowStockVariants.length,
        rtoRatePct,
      },
      lowStockVariants,
      recentAuditLogs: auditLogs,
    };
  }
}
