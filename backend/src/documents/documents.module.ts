import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DocumentAuthorizationService } from './document-authorization.service';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';

@Module({
  imports: [AuthModule],
  controllers: [DocumentsController],
  providers: [DocumentAuthorizationService, DocumentsService],
  exports: [DocumentAuthorizationService, DocumentsService],
})
export class DocumentsModule {}
