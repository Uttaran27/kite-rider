import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // All routes are under /api/v1 (see PROJECT_PLAN.md section 7).
  app.setGlobalPrefix('api/v1');

  // Local demo storage for proof-of-delivery images.
  const uploadsDir = join(process.cwd(), 'uploads');
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
  app.useStaticAssets(uploadsDir, { prefix: '/uploads/' });

  // Strip unknown fields and enforce DTO validation (e.g. LoginDto).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Allow the Expo web/dev client to call the API during local development.
  app.enableCors({
    origin: true,
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Kite Rider API')
    .setDescription(
      'Local portfolio API for the Kite Rider app. Use Authorize with a Bearer token from POST /auth/login.',
    )
    .setVersion('0.0.1')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste the accessToken from POST /auth/login',
      },
      'access-token',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    jsonDocumentUrl: 'docs-json',
  });

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`Kite Rider API listening on http://localhost:${port}/api/v1`);
  console.log(`Swagger UI: http://localhost:${port}/docs`);
  console.log(`Uploads: http://localhost:${port}/uploads/`);
}

await bootstrap();
