import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configure CORS - Required for frontend to connect to backend and WebSocket
  app.enableCors({
    origin: '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Configure body parser with special handling for webhook routes
  const express = require('express');
  
  // Raw body parsing for Dodo Payments webhooks (signature verification needs raw body)
  app.use('/webhooks/dodo', express.raw({ type: 'application/json' }));
  
  // Regular JSON and URL-encoded parsing for all other routes
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));
  
  await app.listen(process.env.PORT ?? 3001);
  console.log(`Server is running on port ${process.env.PORT ?? 3001}`);
}
bootstrap();
