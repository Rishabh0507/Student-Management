import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateActivityDto } from './dto/create-activity.dto';

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async create(studentId: number, dto: CreateActivityDto) {
    return this.prisma.activityEvent.create({
      data: {
        studentId,
        type: dto.type,
        duration: dto.duration ?? 0,
      },
    });
  }

  async findAllByStudent(studentId: number) {
    return this.prisma.activityEvent.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
