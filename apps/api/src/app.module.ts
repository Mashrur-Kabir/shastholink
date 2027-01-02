import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module.js';
import { AppConfigModule } from './config/config.module.js';
import { PrismaModule } from './infra/prisma/prisma.module.js';
import { RedisModule } from './infra/redis/redis.module.js';
import { AppLoggingModule } from './infra/telemetry/logging.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { MailModule } from './infra/mail/mail.module.js';
@Module({
  imports: [
    AppConfigModule,
    AppLoggingModule,
    CommonModule,
    PrismaModule,
    RedisModule,
    MailModule,
    HealthModule,
  ],
})
export class AppModule {}
