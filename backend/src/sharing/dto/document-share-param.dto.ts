import { IsUUID } from 'class-validator';

export class DocumentShareParamDto {
  @IsUUID('4')
  id!: string;

  @IsUUID('4')
  userId!: string;
}
