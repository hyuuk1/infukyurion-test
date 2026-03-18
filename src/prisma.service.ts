import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from './generated/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const connectionString = process.env.DATABASE_URL!;
    const pool = new Pool({
      connectionString,
      // RenderのDBに接続するためにSSLを有効化
      ssl: {
        rejectUnauthorized: false, // 自己署名証明書を許容（Renderの構成では一般的）
      },
    });
    //型チェックでtsが怒るので無理やり渡す
    const adapter = new PrismaPg(pool as any);

    // 組み立てた adapter を親クラス(PrismaClient)に渡す
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
