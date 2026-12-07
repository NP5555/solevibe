import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RmaStatus } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CRM_STAFF_ROLES, Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateRmaDto, UpdateRmaCrmDto } from './dto/rma.dto';
import { RmaService } from './rma.service';

@ApiTags('RMA (7-Day Returns & Exchanges)')
@Controller('rma')
export class RmaController {
  constructor(private readonly rmaService: RmaService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Post()
  submitRma(@Body() dto: CreateRmaDto, @CurrentUser() user?: AuthUser) {
    return this.rmaService.createRma(dto, user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Get('crm')
  listCrm(@Query('status') status?: RmaStatus) {
    return this.rmaService.listRmaCrm(status);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Patch('crm/:id')
  updateCrm(@Param('id') id: string, @Body() dto: UpdateRmaCrmDto, @CurrentUser() user: AuthUser) {
    return this.rmaService.updateRmaCrm(id, dto, user);
  }
}
