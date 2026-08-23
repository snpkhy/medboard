import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { json } from 'express';

import { AppModule } from './app.module';
import { parseAllowedOrigins } from './shared/presentation/cors-origins';
import { DomainExceptionFilter } from './shared/presentation/domain-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true, bodyParser: false });

  const isDevelopment = process.env.NODE_ENV === 'development';
  const webOrigin = process.env.WEB_ORIGIN ?? (isDevelopment ? 'http://localhost:3000' : undefined);
  if (!webOrigin) {
    throw new Error('WEB_ORIGIN must be set outside development');
  }

  const allowedOrigins = parseAllowedOrigins(webOrigin);
  if (allowedOrigins.length === 0) {
    throw new Error(`WEB_ORIGIN contains no usable origin: ${JSON.stringify(webOrigin)}`);
  }

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  app.use(cookieParser());

  // Explicitly mount JSON parser with high limit to handle base64 images
  app.use(
    json({
      limit: '15mb',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      verify: (req: any, res, buf) => {
        req.rawBody = buf;
      },
    }),
  );

  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  app.useGlobalFilters(new DomainExceptionFilter());

  app.enableShutdownHooks();

  const swagger = new DocumentBuilder()
    .setTitle('MedBoard API')
    .setDescription('Medical jobs board API')
    .setVersion('0.1')
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));

  // PORT first: hosting platforms (Render, Fly, Cloud Run…) inject it and route
  // traffic there, so honouring API_PORT alone would leave the service listening
  // on a port nothing forwards to.
  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3001);
  const host = process.env.API_HOST ?? '0.0.0.0';
  await app.listen(port, host);
  // eslint-disable-next-line no-console
  // Printed because a mismatched allow-list fails silently — the browser just
  // gets no CORS header, with nothing in the logs to point at the cause.
  console.log(
    `🚀 API ready at http://${host}:${port}/api · CORS allows: ${allowedOrigins.join(', ')}`,
  );
}

bootstrap();
