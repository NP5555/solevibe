import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CRM_STAFF_ROLES, Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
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
import { PoliciesService } from './policies.service';

@ApiTags('Policies, Settings, Coupons & Support')
@Controller('policies')
export class PoliciesController {
  constructor(private readonly policiesService: PoliciesService) {}

  @Get()
  listPublished() {
    return this.policiesService.listPublishedPolicies();
  }

  @Get('settings/public')
  publicSettings() {
    return this.policiesService.getPublicSettings();
  }

  @Post('coupons/validate')
  validateCoupon(@Body() dto: ValidateCouponDto) {
    return this.policiesService.validateCoupon(dto);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Post('tickets')
  createTicket(@Body() dto: CreateTicketDto, @CurrentUser() user?: AuthUser) {
    return this.policiesService.createTicket(dto, user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Get('crm/all')
  listAllCrm() {
    return this.policiesService.listAllPoliciesCrm();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Post('crm')
  createPolicy(@Body() dto: CreatePolicyDto, @CurrentUser() actor: AuthUser) {
    return this.policiesService.createPolicy(dto, actor);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Patch('crm/:id')
  updatePolicy(
    @Param('id') id: string,
    @Body() dto: UpdatePolicyDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.policiesService.updatePolicy(id, dto, actor);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Get('settings/crm')
  listSettingsCrm() {
    return this.policiesService.listSettingsCrm();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Patch('settings/:key')
  updateSetting(
    @Param('key') key: string,
    @Body() dto: UpdateSettingDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.policiesService.updateSetting(key, dto, actor);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Get('coupons/all')
  listCouponsCrm() {
    return this.policiesService.listCouponsCrm();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Post('coupons')
  createCoupon(@Body() dto: CreateCouponDto, @CurrentUser() actor: AuthUser) {
    return this.policiesService.createCouponCrm(dto, actor);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @Patch('coupons/:id')
  updateCoupon(
    @Param('id') id: string,
    @Body() dto: UpdateCouponDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.policiesService.updateCouponCrm(id, dto, actor);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Get('tickets/crm')
  listTicketsCrm() {
    return this.policiesService.listTicketsCrm();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Patch('tickets/crm/:id')
  updateTicket(
    @Param('id') id: string,
    @Body() dto: UpdateTicketCrmDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.policiesService.updateTicketCrm(id, dto, actor);
  }

  @Get(':slug')
  getBySlug(@Param('slug') slug: string) {
    return this.policiesService.getPolicyBySlug(slug);
  }
}
