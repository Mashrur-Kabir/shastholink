import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { configureApp } from './app.setup.js';
import { AppModule } from './app.module.js';
import { setupOpenApi } from './common/openapi/setup-openapi.js';
import { APP_CONFIG } from './config/config.tokens.js';
import { type Env, loadDotEnvFile } from './config/env.js';

async function bootstrap() {
  loadDotEnvFile();
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  app.enableShutdownHooks();
  configureApp(app);
  const env = app.get<Env>(APP_CONFIG);
  if (env.NODE_ENV !== 'production') setupOpenApi(app);
  await app.listen(env.PORT);
}
await bootstrap();
