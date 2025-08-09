// utils/mask-and-save.ts
import * as path from 'path';
import * as fs from 'fs/promises';
import { extractTextFromUrl } from './extractTextFromUrl';
import { MaskService } from '../mask/mask.service';

const OUTPUT_DIR = path.join(process.cwd(), 'masked-output');

export async function maskAndSaveFile(originalUrl: string): Promise<string> {
  // Ensure output directory exists
  await fs.mkdir(OUTPUT_DIR, { recursive: true });

  // 1. Get original text
  const rawText = await extractTextFromUrl(originalUrl);

  // 2. Mask text
  const maskService = new MaskService();
  const maskedText = maskService['mask'](rawText); // direct access since it's private

  // 3. Generate masked filename
  const parsed = new URL(originalUrl, 'http://localhost');
  const ext = path.extname(parsed.pathname);
  const base = path.basename(parsed.pathname, ext);
  const maskedFileName = `${base}_masked.txt`; // save as plain text
  const maskedPath = path.join(OUTPUT_DIR, maskedFileName);

  // 4. Save to disk
  await fs.writeFile(maskedPath, maskedText, 'utf8');

  return maskedPath; // return local file path for reference or serving
}
