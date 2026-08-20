import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { DocumentIdParamDto } from '../documents/dto/document-id-param.dto';
import { DocumentShareParamDto } from './dto/document-share-param.dto';
import { ShareDocumentDto } from './dto/share-document.dto';
import { SharingService } from './sharing.service';

@UseGuards(JwtAuthGuard)
@Controller('documents')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  @Post(':id/share')
  share(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: DocumentIdParamDto,
    @Body() dto: ShareDocumentDto,
  ) {
    return this.sharingService.shareDocument(params.id, user.id, dto);
  }

  @Get(':id/shares')
  getShares(@CurrentUser() user: AuthenticatedUser, @Param() params: DocumentIdParamDto) {
    return this.sharingService.getShares(params.id, user.id);
  }

  @Delete(':id/share/:userId')
  removeShare(@CurrentUser() user: AuthenticatedUser, @Param() params: DocumentShareParamDto) {
    return this.sharingService.removeShare(params.id, user.id, params.userId);
  }
}
