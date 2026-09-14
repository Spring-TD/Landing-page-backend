import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import express, { Express } from 'express';
import { AppModule } from './app.module';

export async function createNestApp(server: Express = express()) {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server), {
    logger: ['error', 'warn', 'log'],
  });
  app.setGlobalPrefix('api');
  app.enableCors({ origin: true });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );
  return { app, server };
}

let cachedServer: Express | undefined;

/** Cached Express instance for Vercel serverless invocations. */
export async function getExpressInstance(): Promise<Express> {
  if (!cachedServer) {
    const { app, server } = await createNestApp();
    await app.init();
    cachedServer = server;
  }
  return cachedServer;
}
