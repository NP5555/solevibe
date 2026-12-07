import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { CRM_STAFF_ROLES, Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateStaffUserDto, UpdateUserCrmDto } from './dto/users.dto';
import { UsersService } from './users.service';

@ApiTags('Users & CRM Customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users/crm')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles(...CRM_STAFF_ROLES)
  @Get()
  list(@Query('role') role?: UserRole, @Query('search') search?: string) {
    return this.usersService.listUsersCrm(role, search);
  }

  @Roles(UserRole.ADMIN)
  @Post()
  create(@Body() dto: CreateStaffUserDto, @CurrentUser() actor: AuthUser) {
    return this.usersService.createUserCrm(dto, actor);
  }

  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.SUPPORT)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateUserCrmDto,
    @CurrentUser() actor: AuthUser,
  ) {
    return this.usersService.updateUserCrm(id, dto, actor);
  }
}
