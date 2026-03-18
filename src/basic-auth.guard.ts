import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BasicAuthGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    const [userId, password] = this.extractCredentials(authHeader);
    await this.validateUser(userId, password);

    request.user = { user_id: userId };
    return true;
  }

  private extractCredentials(authHeader?: string): [string, string] {
    if (!authHeader || !authHeader.startsWith('Basic ')) {
      throw new UnauthorizedException('Authentication failed');
    }

    const b64auth = authHeader.split(' ')[1];
    const credentials = Buffer.from(b64auth, 'base64').toString('utf-8');
    const [userId, password] = credentials.split(':');

    if (!userId || !password) {
      throw new UnauthorizedException('Authentication failed');
    }

    return [userId, password];
  }

  private async validateUser(userId: string, password: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Authentication failed');
    }
  }
}
