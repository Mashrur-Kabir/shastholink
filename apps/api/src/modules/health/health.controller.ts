import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  /** Liveness only: must not touch the database, so Neon can stay asleep. */
  @Get('live')
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }
}
