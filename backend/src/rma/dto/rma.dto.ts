import { ApiProperty } from '@nestjs/swagger';
import { RmaReason, RmaStatus, RmaType } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateRmaDto {
  @ApiProperty({ example: 'SV-20261201-1001' })
  @IsString()
  orderNumber: string;

  @ApiProperty({ example: '+923331234567' })
  @IsString()
  customerPhone: string;

  @ApiProperty({ enum: RmaType })
  @IsEnum(RmaType)
  requestType: RmaType;

  @ApiProperty({ enum: RmaReason })
  @IsEnum(RmaReason)
  reason: RmaReason;

  @ApiProperty({ required: false, example: '43' })
  @IsOptional()
  @IsString()
  requestedSize?: string;

  @ApiProperty({ required: false, example: 'Brown' })
  @IsOptional()
  @IsString()
  requestedColor?: string;

  @ApiProperty({ required: false, default: 'store_credit' })
  @IsOptional()
  @IsString()
  refundMethod?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bankDetails?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  evidenceNote?: string;
}

export class UpdateRmaCrmDto {
  @ApiProperty({ enum: RmaStatus })
  @IsEnum(RmaStatus)
  status: RmaStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  adminNotes?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  issueStoreCredit?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  creditAmountPkr?: number;
}
