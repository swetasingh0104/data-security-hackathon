import {
  Controller,
  Get,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { Response } from 'express';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('dashboard')
  getDashboard(@Res() res: Response): void {
    res.sendFile(join(__dirname, '..', 'src', 'public', 'index.html'));
  }

  @Post('mask-sensitive')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          cb(null, `${Date.now()}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  async handleUpload(@UploadedFile() file: any) {
    const fullPath = join(process.cwd(), file.path);
    const result = await this.appService.processAndMask(fullPath);
    return {
      originalName: file.originalname,
      maskedText: result,
    };
  }
}
