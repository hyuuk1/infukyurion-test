import {
  BadRequestException,
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { ApiException } from './api.exception';
import * as bcrypt from 'bcrypt';

const APP_CONFIG = {
  USER_ID: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 20,
    //すべて半角英数字であることを強制する正規表現です。
    PATTERN: /^[a-zA-Z0-9]+$/,
  },
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 20,
    //全角文字や半角スペースを弾き、半角の英字・数字・記号のみを許可する正規表現です。
    PATTERN: /^[!-~]+$/,
  },
  NICKNAME: {
    MAX_LENGTH: 30,
    // 制御文字（改行等）を含まない印字可能文字の正規表現
    PATTERN: /^[^\p{C}]+$/u,
  },
  COMMENT: {
    MAX_LENGTH: 100,
    // 制御文字（改行等）を含まない印字可能文字の正規表現
    PATTERN: /^[^\p{C}]+$/u,
  },
  BCRYPT_SALT_ROUNDS: 10,
} as const;

@Injectable()
export class AppService {
  constructor(private prisma: PrismaService) {}

  async signup(body: any) {
    const { user_id, password } = body;

    this.validateSignupInput(user_id, password);
    await this.ensureUserDoesNotExist(user_id);

    const hashedPassword = await this.hashPassword(password);
    const user = await this.prisma.user.create({
      data: { user_id, password: hashedPassword, nickname: user_id },
    });

    return {
      message: 'Account successfully created',
      user: { user_id: user.user_id, nickname: user.nickname },
    };
  }

  async getUser(targetUserId: string) {
    const user = await this.findUserOrThrow(targetUserId);

    return {
      message: 'User details by user_id',
      user: this.formatUserResponse(user),
    };
  }

  async updateUser(
    targetUserId: string,
    authUserId: string,
    nickname?: string,
    comment?: string,
  ) {
    this.validateUpdatePermission(targetUserId, authUserId);
    await this.findUserOrThrow(targetUserId);
    this.validateUpdatePayload(nickname, comment);

    const updatedUser = await this.prisma.user.update({
      where: { user_id: targetUserId },
      data: {
        ...(nickname && { nickname }),
        ...(comment && { comment }),
      },
    });

    return {
      message: 'User successfully updated',
      recipe: [
        {
          nickname: updatedUser.nickname,
          comment: updatedUser.comment,
        },
      ],
    };
  }

  async closeUser(authUserId: string) {
    await this.prisma.user.delete({
      where: { user_id: authUserId },
    });

    return {
      message: 'Account and user successfully removed',
    };
  }

  // --- Private Helper Methods ---

  private validateSignupInput(userId?: string, password?: string): void {
    if (!userId || !password) {
      throw new ApiException(
        'Account creation failed',
        'Required user_id and password',
        HttpStatus.BAD_REQUEST,
      );
    }

    const isInvalidLength =
      userId.length < APP_CONFIG.USER_ID.MIN_LENGTH ||
      userId.length > APP_CONFIG.USER_ID.MAX_LENGTH ||
      password.length < APP_CONFIG.PASSWORD.MIN_LENGTH ||
      password.length > APP_CONFIG.PASSWORD.MAX_LENGTH;

    if (isInvalidLength) {
      throw new ApiException(
        'Account creation failed',
        'Input length is incorrect',
        HttpStatus.BAD_REQUEST,
      );
    }

    const isInvalidPattern =
      !APP_CONFIG.USER_ID.PATTERN.test(userId) ||
      !APP_CONFIG.PASSWORD.PATTERN.test(password);

    if (isInvalidPattern) {
      throw new ApiException(
        'Account creation failed',
        'Incorrect character pattern',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async ensureUserDoesNotExist(userId: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });
    if (user) {
      throw new ApiException(
        'Account creation failed',
        'Already same user_id is used',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  private async findUserOrThrow(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { user_id: userId },
    });
    if (!user) {
      throw new NotFoundException({ message: 'No User found' });
    }
    return user;
  }

  private validateUpdatePermission(targetId: string, authId: string): void {
    if (targetId !== authId) {
      throw new ForbiddenException({ message: 'No Permission for Update' });
    }
  }

  private validateUpdatePayload(nickname?: string, comment?: string): void {
    if (!nickname && !comment) {
      throw new BadRequestException({
        message: 'User updation failed',
        cause: 'required nickname or comment',
      });
    }

    const isNicknameInvalid =
      nickname &&
      (nickname.length > APP_CONFIG.NICKNAME.MAX_LENGTH ||
        !APP_CONFIG.NICKNAME.PATTERN.test(nickname));
    const isCommentInvalid =
      comment &&
      (comment.length > APP_CONFIG.COMMENT.MAX_LENGTH ||
        !APP_CONFIG.COMMENT.PATTERN.test(comment));

    if (isNicknameInvalid || isCommentInvalid) {
      throw new BadRequestException({
        message: 'User updation failed',
        cause: 'String length limit exceeded or containing invalid characters',
      });
    }
  }

  private formatUserResponse(user: any) {
    return {
      user_id: user.user_id,
      nickname: user.nickname || user.user_id,
      ...(user.comment && { comment: user.comment }),
    };
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, APP_CONFIG.BCRYPT_SALT_ROUNDS);
  }
}
