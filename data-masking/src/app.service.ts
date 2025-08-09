import { Injectable } from '@nestjs/common';
import { extractTextFromUrl } from './utils/extractTextFromUrl';

const SENSITIVE_PATTERNS: Record<string, RegExp> = {
  email: /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g,
  phone: /\b\d{10}\b/g,
  credit_card: /\b(?:\d[ -]*?){13,16}\b/g,
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
};

@Injectable()
export class AppService {
  async processAndMask(filePath: string): Promise<string> {
    const text = await extractTextFromUrl(`http://localhost:4000/${filePath}`);
    return this.maskSensitiveData(text);
  }

  private maskSensitiveData(text: string): string {
    for (const pattern of Object.values(SENSITIVE_PATTERNS)) {
      text = text.replace(pattern, '***MASKED***');
    }
    return text;
  }
}
