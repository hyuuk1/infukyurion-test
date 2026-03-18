import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from './generated/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const connectionString = process.env.DATABASE_URL!;
    const pool = new Pool({ connectionString });
    //型チェックでtsが怒るので無理やり渡す
    const adapter = new PrismaPg(pool as any);

    // 組み立てた adapter を親クラス(PrismaClient)に渡す
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
