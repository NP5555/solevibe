import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CRM_STAFF_ROLES, Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateOrderDto, UpdateOrderCrmDto } from './dto/orders.dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Post('checkout')
  checkout(@Body() dto: CreateOrderDto, @CurrentUser() user?: AuthUser) {
    return this.ordersService.createOrder(dto, user);
  }

  @Get('track')
  track(@Query('orderNumber') orderNumber: string, @Query('phone') phone: string) {
    return this.ordersService.trackOrder(orderNumber, phone);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Get('crm')
  listCrm(@Query('status') status?: OrderStatus, @Query('search') search?: string) {
    return this.ordersService.listOrdersCrm(status, search);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...CRM_STAFF_ROLES)
  @Patch('crm/:id')
  updateCrm(
    @Param('id') id: string,
    @Body() dto: UpdateOrderCrmDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.updateOrderCrm(id, dto, user);
  }
}
