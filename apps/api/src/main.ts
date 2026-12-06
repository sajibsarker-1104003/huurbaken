import 'dotenv/config';
import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');

  // Behind Render/Koyeb/Vercel proxies: use the real client IP for rate limiting.
  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false })); // allow Swagger UI assets

  const origins = (process.env.CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origins,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Admin-Key', 'Authorization'],
    maxAge: 86400,
  });

  app.setGlobalPrefix('api', { exclude: ['health'] });
  app.enableShutdownHooks();

  const doc = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Huurbaken API')
      .setDescription(
        'Lead intake & admin API for Huurbaken (test data only).\n\n' +
          '**Public:** `POST /api/leads`\n\n' +
          '**Admin:** endpoints require header `X-Admin-Key` matching env `ADMIN_API_KEY`.\n\n' +
          'Swagger UI available at `/docs`.',
      )
      .setVersion('1.1')
      .addApiKey({ type: 'apiKey', name: 'X-Admin-Key', in: 'header' }, 'admin-key')
      .build(),
  );
  SwaggerModule.setup('docs', app, doc, {
    customSiteTitle: 'Huurbaken API Docs',
    swaggerOptions: { persistAuthorization: true },
  });

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port, '0.0.0.0');
  logger.log(`API listening on :${port} (docs at /docs, CORS: ${origins.join(', ')})`);
}
bootstrap();
