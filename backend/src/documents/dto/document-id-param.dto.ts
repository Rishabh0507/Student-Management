import { IsUUID } from 'class-validator';

export class DocumentIdParamDto {
  @IsUUID('4')
  id!: string;
}
