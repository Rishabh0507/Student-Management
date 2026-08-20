import { DocumentSharePermission } from '@prisma/client';
import { IsEnum, IsUUID } from 'class-validator';

export class ShareDocumentDto {
  @IsUUID('4')
  userId!: string;

  @IsEnum(DocumentSharePermission)
  permission!: DocumentSharePermission;
}
