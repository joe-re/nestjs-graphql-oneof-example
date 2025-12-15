import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Enable global validation pipe with class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Enable CORS for frontend
  const corsOrigin = process.env.CORS_ORIGIN;
  if (!corsOrigin && process.env.NODE_ENV === 'production') {
    logger.warn(
      'CORS_ORIGIN is not set in production environment. ' +
      'This may cause security issues. Please set CORS_ORIGIN environment variable.',
    );
  }
  app.enableCors({
    origin: corsOrigin || 'http://localhost:3000',
    credentials: true,
  });

  const port = process.env.PORT;
  if (!port && process.env.NODE_ENV === 'production') {
    logger.warn(
      'PORT is not set in production environment. ' +
      'Defaulting to 3001. Please set PORT environment variable.',
    );
  }
  const portNumber = port ? parseInt(port, 10) : 3001;
  await app.listen(portNumber);

  const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
  logger.log(`Application is running on: http://${host}:${portNumber}/graphql`);
}
bootstrap();
