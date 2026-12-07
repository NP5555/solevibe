import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Bilal Ahmed' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'bilal@example.pk' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ required: false, example: '+923001234567' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ required: false, example: 'Lahore' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ required: false, example: 'Model Town, Lahore' })
  @IsOptional()
  @IsString()
  address?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'admin@thesolevibe.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SoleVibeAdmin!2026' })
  @IsString()
  password: string;
}
