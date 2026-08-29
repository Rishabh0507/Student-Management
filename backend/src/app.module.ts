import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ActivityModule } from './activity/activity.module';
import { AuthModule } from './auth/auth.module';
import configuration from './config/configuration';
import { envValidationSchema } from './config/env.validation';
import { CoursesModule } from './courses/courses.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { HealthModule } from './health/health.module';
import { LessonsModule } from './lessons/lessons.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProgressModule } from './progress/progress.module';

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
    ActivityModule,
    AuthModule,
    CoursesModule,
    DashboardModule,
    HealthModule,
    LessonsModule,
    PrismaModule,
    ProgressModule,
  ],
})
export class AppModule {}
