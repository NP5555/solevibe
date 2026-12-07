import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthUser } from '../decorators/current-user.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Authentication token required');
    }
    try {
      const payload = await this.jwtService.verifyAsync<AuthUser>(token, {
        secret: this.config.get<string>('JWT_SECRET') ?? 'solevibe-dev-jwt-secret-change-in-production',
      });
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired session token');
    }
  }

  private extractToken(request: Request): string | undefined {
    const auth = request.headers.authorization;
    if (!auth) return undefined;
    const [type, token] = auth.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const auth = request.headers.authorization;
    if (!auth) return true;
    const [type, token] = auth.split(' ');
    if (type === 'Bearer' && token) {
      try {
        request.user = await this.jwtService.verifyAsync<AuthUser>(token, {
          secret: this.config.get<string>('JWT_SECRET') ?? 'solevibe-dev-jwt-secret-change-in-production',
        });
      } catch {
        // Ignore invalid optional token for guest checkout
      }
    }
    return true;
  }
}
