import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AppService } from './app.service';
import { BasicAuthGuard } from './basic-auth.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('signup')
  @HttpCode(HttpStatus.OK)
  async signup(@Body() body: any) {
    return this.appService.signup(body);
  }

  @Get('users/:user_id')
  @UseGuards(BasicAuthGuard)
  async getUser(@Param('user_id') userId: string) {
    return this.appService.getUser(userId);
  }

  @Patch('users/:user_id')
  @UseGuards(BasicAuthGuard)
  async updateUser(
    @Param('user_id') userId: string,
    @Body('nickname') nickname: string,
    @Body('comment') comment: string,
    @Req() req: any, // Guardでセットした認証ユーザー情報を取得
  ) {
    // req.user.user_id は BasicAuthGuard でセットしたID
    return this.appService.updateUser(
      userId,
      req.user.user_id,
      nickname,
      comment,
    );
  }

  @Post('close')
  //POSTだがリソースを作ってはいないのでステータスコード200を返す
  @HttpCode(HttpStatus.OK)
  @UseGuards(BasicAuthGuard)
  async closeAccount(@Req() req: any) {
    return this.appService.closeUser(req.user.user_id);
  }
}
