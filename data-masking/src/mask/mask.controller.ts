// mask.controller.ts
import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MaskService } from './mask.service';
import { diskStorage } from 'multer';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { maskingRules } from '../utils/masking-rules';

@ApiTags('Mask')
@Controller('mask')
export class MaskController {
  constructor(private readonly maskService: MaskService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a document to mask sensitive data' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination:  process.env.PATH_TO_MASKED_FILES ||  './uploads',
        filename: (_, file, cb) => {
          const ext = path.extname(file.originalname);
          cb(null, `${uuidv4()}${ext}`);
        },
      }),
    }),
  )
  async handleFileUpload(@UploadedFile() file: Express.Multer.File) {
    const fileUrl = `http://localhost:4002/${ process.env.PATH_TO_MASKED_FILES || 'uploads'}/${file.filename}`;
    const text = await this.maskService.extractAndMaskText(fileUrl);
    return {
      maskedText: text,
      original: fileUrl,
      maskedFile: `http://localhost:4002/uploads/${file.filename}`,
    };
  }
}
