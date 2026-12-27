import { NestFactory } from '@nestjs/core';
import { configureApp } from './app.setup.js';
import { AppModule } from './app.module.js';
import { APP_CONFIG } from './config/config.tokens.js';
import { type Env, loadDotEnvFile } from './config/env.js';

async function bootstrap() {
  loadDotEnvFile();
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  configureApp(app);
  const env = app.get<Env>(APP_CONFIG);
  await app.listen(env.PORT);
}
await bootstrap();
