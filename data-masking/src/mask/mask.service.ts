// mask.service.ts
import { Injectable } from '@nestjs/common';
import { maskAndSaveFile } from 'src/utils/mask-and-save';

@Injectable()
export class MaskService {

  async extractAndMaskText(fileUrl: string): Promise<string> {
   return await maskAndSaveFile(fileUrl);
    
  }
}
