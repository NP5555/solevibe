import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DiscountType } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCouponDto,
  CreatePolicyDto,
  CreateTicketDto,
  UpdateCouponDto,
  UpdatePolicyDto,
  UpdateSettingDto,
  UpdateTicketCrmDto,
  ValidateCouponDto,
} from './dto/policies.dto';

@Injectable()
export class PoliciesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listPublishedPolicies() {
    return this.prisma.policy.findMany({
      where: { isPublished: true },
      orderBy: { title: 'asc' },
    });
  }

  async getPolicyBySlug(slug: string) {
    const policy = await this.prisma.policy.findUnique({
      where: { slug },
      include: {
        revisions: {
          orderBy: { version: 'desc' },
          take: 10,
          include: { editedBy: { select: { name: true, email: true } } },
        },
      },
    });
    if (!policy) throw new NotFoundException('Policy not found');
    return policy;
  }

  async listAllPoliciesCrm() {
    return this.prisma.policy.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        revisions: {
          orderBy: { version: 'desc' },
          take: 5,
          include: { editedBy: { select: { name: true, email: true } } },
        },
      },
    });
  }

  async createPolicy(dto: CreatePolicyDto, actor: AuthUser) {
    const created = await this.prisma.policy.create({
      data: {
        ...dto,
        revisions: {
          create: {
            version: 1,
            title: dto.title,
            contentMarkdown: dto.contentMarkdown,
            changeNote: 'Created policy in CRM',
            editedById: actor.sub,
          },
        },
      },
    });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'POLICY_CREATED',
      entityType: 'Policy',
      entityId: created.id,
      details: { slug: created.slug },
    });
    return created;
  }

  async updatePolicy(id: string, dto: UpdatePolicyDto, actor: AuthUser) {
    const existing = await this.prisma.policy.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Policy not found');

    const nextVersion = existing.version + 1;
    const nextTitle = dto.title ?? existing.title;
    const nextMarkdown = dto.contentMarkdown ?? existing.contentMarkdown;

    const updated = await this.prisma.policy.update({
      where: { id },
      data: {
        title: nextTitle,
        summary: dto.summary ?? existing.summary,
        contentMarkdown: nextMarkdown,
        isPublished: dto.isPublished ?? existing.isPublished,
        version: nextVersion,
        effectiveDate: new Date(),
        revisions: {
          create: {
            version: nextVersion,
            title: nextTitle,
            contentMarkdown: nextMarkdown,
            changeNote: dto.changeNote ?? `Updated to v${nextVersion}`,
            editedById: actor.sub,
          },
        },
      },
      include: { revisions: { orderBy: { version: 'desc' }, take: 10 } },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'POLICY_UPDATED',
      entityType: 'Policy',
      entityId: id,
      details: { slug: existing.slug, version: nextVersion, changeNote: dto.changeNote },
    });
    return updated;
  }

  async getPublicSettings() {
    const rows = await this.prisma.storeSetting.findMany({ orderBy: { group: 'asc' } });
    return rows.reduce<Record<string, string>>((acc, r) => {
      acc[r.key] = r.value;
      return acc;
    }, {});
  }

  async listSettingsCrm() {
    return this.prisma.storeSetting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] });
  }

  async updateSetting(key: string, dto: UpdateSettingDto, actor: AuthUser) {
    const existing = await this.prisma.storeSetting.findUnique({ where: { key } });
    if (!existing) throw new NotFoundException('Setting key not found');

    const updated = await this.prisma.storeSetting.update({
      where: { key },
      data: { value: dto.value },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'SETTING_UPDATED',
      entityType: 'StoreSetting',
      entityId: key,
      details: { from: existing.value, to: dto.value },
    });
    return updated;
  }

  async validateCoupon(dto: ValidateCouponDto) {
    const code = dto.code.trim().toUpperCase();
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive || coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException('Invalid or exhausted coupon code');
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      throw new BadRequestException('Coupon code expired');
    }
    if (dto.subtotalPkr < coupon.minOrderPkr) {
      throw new BadRequestException(`Minimum subtotal of PKR ${coupon.minOrderPkr} required`);
    }
    const discountPkr =
      coupon.discountType === DiscountType.PERCENT
        ? Math.round((dto.subtotalPkr * coupon.value) / 100)
        : coupon.value;
    return {
      code: coupon.code,
      description: coupon.description,
      discountPkr: Math.min(discountPkr, dto.subtotalPkr),
    };
  }

  async listCouponsCrm() {
    return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async createCouponCrm(dto: CreateCouponDto, actor: AuthUser) {
    const created = await this.prisma.coupon.create({
      data: { ...dto, code: dto.code.trim().toUpperCase() },
    });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'COUPON_CREATED',
      entityType: 'Coupon',
      entityId: created.id,
      details: { code: created.code },
    });
    return created;
  }

  async updateCouponCrm(id: string, dto: UpdateCouponDto, actor: AuthUser) {
    const updated = await this.prisma.coupon.update({ where: { id }, data: dto });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'COUPON_UPDATED',
      entityType: 'Coupon',
      entityId: id,
      details: dto as Record<string, unknown>,
    });
    return updated;
  }

  async createTicket(dto: CreateTicketDto, user?: AuthUser) {
    return this.prisma.supportTicket.create({
      data: {
        ...dto,
        userId: user?.sub ?? null,
      },
    });
  }

  async listTicketsCrm() {
    return this.prisma.supportTicket.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async updateTicketCrm(id: string, dto: UpdateTicketCrmDto, actor: AuthUser) {
    const updated = await this.prisma.supportTicket.update({
      where: { id },
      data: dto,
    });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'TICKET_UPDATED',
      entityType: 'SupportTicket',
      entityId: id,
      details: dto as Record<string, unknown>,
    });
    return updated;
  }
}
