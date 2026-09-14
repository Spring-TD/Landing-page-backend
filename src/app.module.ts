import { Module } from '@nestjs/common';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AdminUser, Faq, Message, Page, Post, PricingPlan } from './entities';
import { AuthModule } from './auth';
import { PublicModule } from './public';
import { AdminModule } from './admin';
import { SeedService } from './seed';

const ENTITIES = [Page, Post, PricingPlan, Faq, Message, AdminUser];

function databasePath() {
  if (process.env.DB_PATH) return process.env.DB_PATH;
  // Vercel serverless is read-only except /tmp
  if (process.env.VERCEL) return '/tmp/spring-cms.sqlite';
  return 'spring-cms.sqlite';
}

function typeOrmConfig(): TypeOrmModuleOptions {
  const database = databasePath();
  // sql.js is pure WASM and runs on Vercel; better-sqlite3 is used locally/Docker
  if (process.env.VERCEL) {
    return {
      type: 'sqljs',
      location: database,
      autoSave: true,
      entities: ENTITIES,
      synchronize: true,
    };
  }
  return {
    type: 'better-sqlite3',
    database,
    entities: ENTITIES,
    synchronize: true,
  };
}

@Module({
  imports: [
    TypeOrmModule.forRoot(typeOrmConfig()),
    TypeOrmModule.forFeature([AdminUser, Page, Post, PricingPlan, Faq]),
    AuthModule,
    PublicModule,
    AdminModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
