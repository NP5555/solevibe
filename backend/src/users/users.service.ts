import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { hashPassword } from '../common/utils/password.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStaffUserDto, UpdateUserCrmDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listUsersCrm(role?: UserRole, search?: string) {
    const users = await this.prisma.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } },
                { city: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        segment: true,
        city: true,
        address: true,
        storeCreditPkr: true,
        isActive: true,
        notes: true,
        createdAt: true,
        orders: {
          select: { totalPkr: true, orderStatus: true },
        },
        _count: {
          select: { orders: true, rmaRequests: true, tickets: true },
        },
      },
    });

    return users.map((u) => {
      const lifetimeValuePkr = u.orders
        .filter((o) => o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'RTO')
        .reduce((sum, o) => sum + o.totalPkr, 0);
      const { orders: _orders, ...rest } = u;
      return { ...rest, lifetimeValuePkr };
    });
  }

  async createUserCrm(dto: CreateStaffUserDto, actor: AuthUser) {
    const email = dto.email.trim().toLowerCase();
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('Email already registered');

    const created = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        phone: dto.phone?.trim(),
        city: dto.city?.trim(),
        role: dto.role,
        passwordHash: hashPassword(dto.password),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        segment: true,
        phone: true,
        city: true,
        storeCreditPkr: true,
        isActive: true,
        createdAt: true,
      },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'USER_CREATED_CRM',
      entityType: 'User',
      entityId: created.id,
      details: { email: created.email, role: created.role },
    });
    return created;
  }

  async updateUserCrm(id: string, dto: UpdateUserCrmDto, actor: AuthUser) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('User not found');

    const updated = await this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        segment: true,
        city: true,
        storeCreditPkr: true,
        isActive: true,
        notes: true,
      },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'USER_UPDATED_CRM',
      entityType: 'User',
      entityId: id,
      details: dto as Record<string, unknown>,
    });
    return updated;
  }
}
