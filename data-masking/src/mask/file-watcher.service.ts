import { Injectable, Logger } from '@nestjs/common';
import * as chokidar from 'chokidar';
import * as fs from 'fs';
import * as xlsx from 'xlsx';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf';
import * as path from 'path';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { maskingRules } from '../utils/masking-rules';
import { ConfigService } from '@nestjs/config';

const fontMapping: Record<string, string> = {
  Courier: StandardFonts.Courier,
  Helvetica: StandardFonts.Helvetica,
  Times: StandardFonts.TimesRoman,
  TimesNewRoman: StandardFonts.TimesRoman,
  CourierBold: 'Courier-Bold',
  CourierOblique: 'Courier-Oblique',
  CourierBoldOblique: 'Courier-BoldOblique',
  HelveticaBold: 'Helvetica-Bold',
  HelveticaOblique: 'Helvetica-Oblique',
  HelveticaBoldOblique: 'Helvetica-BoldOblique',
  TimesRoman: 'Times-Roman',
  TimesRomanBold: 'Times-Bold',
  TimesRomanItalic: 'Times-Italic',
  TimesRomanBoldItalic: 'Times-BoldItalic',
  Symbol: 'Symbol',
  ZapfDingbats: 'ZapfDingbats',
  '': StandardFonts.Helvetica, // fallback for empty fontName
  Default: StandardFonts.Helvetica, // general fallback
};

interface MaskingRule {
  name: string;
  pattern: string;
  replacement?: string;
  replacementFunction?: string;
}

@Injectable()
export class FileWatcherService {
  private logger = new Logger(FileWatcherService.name);
  constructor(private readonly configService: ConfigService) {}
  async onModuleInit() {
    console.log('FileWatcherService initialized');
    const filePath = this.configService.get<string>('WATCH_FOLDER') || '';
    console.log(`Watching folder: ${filePath}`);
    const uploadPath = path.resolve(__dirname, filePath);

    const watcher = chokidar.watch(uploadPath, {
      ignored: /(^|[\/\\])\../,
      persistent: true,
    });

    watcher.on('add', (filePath) => this.handleFile(filePath));
  }

  private async handleFile(filePath: string) {
    this.logger.log(`New file detected: ${filePath}`);
    const ext = filePath.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'xlsx':
        this.handleExcel(filePath);
        break;
      case 'docx':
        await this.handleDocx(filePath);
        break;
      case 'pdf':
        await this.handlePDF(filePath);
        break;
      default:
        this.logger.warn(`Unsupported file type detected: ${ext}`);
    }
  }

  private handleExcel(filePath: string) {
    const workbook = xlsx.readFile(filePath);
    const newWorkbook = xlsx.utils.book_new();

    workbook.SheetNames.forEach((sheet) => {
      const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheet], {
        header: 1,
      });
      const masked = data.map((row: any) =>
        row.map((cell) => this.maskSensitiveData(String(cell))),
      );
      const newSheet = xlsx.utils.aoa_to_sheet(masked);
      xlsx.utils.book_append_sheet(newWorkbook, newSheet, sheet);
    });

    const outputDir = 'uploads';
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

    const fileName = path.basename(filePath);
    const maskedFilePath = path.join(outputDir, fileName);
    xlsx.writeFile(newWorkbook, maskedFilePath);

    this.logger.log(`Masked Excel saved to: ${maskedFilePath}`);
  }

  private async handleDocx(filePath: string) {
    try {
      const buffer = fs.readFileSync(filePath);
      const result = await mammoth.extractRawText({ buffer });
      if (!result || typeof result.value !== 'string') {
        // Skip silently if no text extracted
        return;
      }
      const maskedText = this.maskSensitiveData(result.value);

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: maskedText.split('\n').map(
              (line) =>
                new Paragraph({
                  children: [new TextRun(line)],
                }),
            ),
          },
        ],
      });

      const outputDir = 'uploads';
      if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

      const fileName = path.basename(filePath);
      const maskedFilePath = path.join(outputDir, fileName);

      const packedBuffer = await Packer.toBuffer(doc);
      fs.writeFileSync(maskedFilePath, packedBuffer);

      this.logger.log(`Masked DOCX saved to: ${maskedFilePath}`);
    } catch (err) {
      // **Here: just return silently and skip the file on any error**
      return;
    }
  }

  private async handlePDF(
    filePath: string,
    text?: 'abcd',
    replaceText?: 'efgh',
  ) {
    try {
      const existingPdfBytes = fs.readFileSync(filePath);

      const pdfDoc = await PDFDocument.load(existingPdfBytes);

      const loadingTask = pdfjsLib.getDocument({ data: existingPdfBytes });
      const pdf = await loadingTask.promise;

      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      for (let i = 0; i < pdfDoc.getPageCount(); i++) {
        const page = pdfDoc.getPage(i);

        const pdfjsPage = await pdf.getPage(i + 1);
        const viewport = pdfjsPage.getViewport({ scale: 1.0 });
        const content = await pdfjsPage.getTextContent();

        for (const item of content.items as any[]) {
          const originalText = item.str;

          const maskedText = this.maskSensitiveData(originalText);

          if (originalText === maskedText || !maskedText.trim()) continue;

          const [a, b, c, d, e, f] = item.transform;
          const fontSize = Math.sqrt(a * a + b * b) || 10;
          const textWidth = helveticaFont.widthOfTextAtSize(
            maskedText,
            fontSize,
          );
          const textHeight = fontSize;

          //   page.drawRectangle({
          //     x: e,
          //     y: f - textHeight * 0.25,
          //     width: textWidth,
          //     height: textHeight * 1.2,
          //     color: rgb(1, 1, 1),
          //   });
          const rawFontName = item.fontName || 'Helvetica';
          const mappedFontName =
            fontMapping[rawFontName] || StandardFonts.Helvetica;
          const font = await pdfDoc.embedFont(mappedFontName);

          page.drawRectangle({
            x: e,
            y: f - textHeight * 0.25,
            width: item.width,
            height: item.height,
            color: rgb(1, 1, 1),
          });

          page.drawText(maskedText, {
            x: e,
            y: f,
            size: fontSize,
            font: font,
            color: rgb(0, 0, 0),
          });
        }
      }

      const maskedFilePath = path.join(filePath);

      const maskedPdfBytes = await pdfDoc.save();
      fs.writeFileSync(maskedFilePath, maskedPdfBytes);
      this.logger.log(`Masked PDF saved to: ${maskedFilePath}`);
    } catch (err: any) {
      if (err.name === 'PasswordException') {
        this.logger.warn(
          `PDF is password protected, skipping file: ${filePath}`,
        );
      } else if (err.name === 'InvalidPDFException') {
        this.logger.warn(`PDF is invalid/corrupt, skipping file: ${filePath}`);
      } else {
        this.logger.error(`Failed to process PDF: ${filePath}`, err.stack);
      }
    }
  }

  private maskSensitiveData(text: string): string {
    for (const rule of maskingRules) {
      const regex = new RegExp(rule.pattern, 'g');

      if (rule.replacementFunction) {
        // Dynamically evaluate the replacement function
        // ⚠️ Ensure input is from trusted source only to avoid code injection
        // eslint-disable-next-line no-eval
        const fn = eval(rule.replacementFunction);
        text = text.replace(regex, fn);
      } else if (rule.replacement) {
        text = text.replace(regex, rule.replacement);
      }
    }

    return text;
  }
}
