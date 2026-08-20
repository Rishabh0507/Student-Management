import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import configuration from './config/configuration';
import { envValidationSchema } from './config/env.validation';
import { DocumentsModule } from './documents/documents.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { SharingModule } from './sharing/sharing.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      cache: true,
      envFilePath: [`.env.${process.env.NODE_ENV ?? 'development'}`, '.env'],
      isGlobal: true,
      load: [configuration],
      validationOptions: {
        abortEarly: false,
        allowUnknown: true,
      },
      validationSchema: envValidationSchema,
    }),
    AuthModule,
    DocumentsModule,
    HealthModule,
    PrismaModule,
    SharingModule,
  ],
})
export class AppModule {}
