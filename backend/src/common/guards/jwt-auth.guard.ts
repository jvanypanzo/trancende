import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    let req: any;

    if (context.getType() === 'http') {
      req = context.switchToHttp().getRequest();
    } else {
      const gqlContext = GqlExecutionContext.create(context).getContext();
      req = gqlContext?.req;
    }

    if (!req) {
      throw new UnauthorizedException('No request found');
    }

    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    if (!token) {
      throw new UnauthorizedException('No token found');
    }

    try {
      const decoded = this.jwtService.verify(token);
      req.user = {
        id: decoded.id || decoded.sub,
        email: decoded.email,
        username: decoded.username,
      };
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
