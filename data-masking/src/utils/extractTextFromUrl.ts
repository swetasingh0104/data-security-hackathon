// utils/extract-text.ts
import axios from 'axios';
import * as fs from 'fs/promises';
import * as path from 'path';
import { URL } from 'url';
import * as pdfParse from 'pdf-parse';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import textract from 'textract';


/**
 * Reads a local file into a Buffer or downloads a remote URL into a Buffer.
 * Supports both PDFs and XLSX (and other binary types) transparently.
 */
async function fetchFileBuffer(fileLink: string): Promise<Buffer> {
  if (fileLink.startsWith('http://localhost:4002/')) {
    // Local‐host URL → map to local disk path
    const parsed = new URL(fileLink);
    let relPath = parsed.pathname.replace(/^\/+/, ''); // remove leading slash
    relPath = path.normalize(relPath);
    const absolutePath = path.join(process.cwd(), relPath);

    try {
      await fs.access(absolutePath);
    } catch {
      throw new Error(`File not found on disk: ${absolutePath}`);
    }
    return await fs.readFile(absolutePath);
  } else {
    // Remote URL → download via Axios
    const resp = await axios.get(fileLink, { responseType: 'arraybuffer' });
    return Buffer.from(resp.data);
  }
}

/**
 * Extracts plain text from a PDF Buffer using pdf-parse.
 */
export async function extractFromPdfBuffer(pdfBuffer: Buffer): Promise<string> {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (err: any) {
    console.error('[extractFromPdfBuffer] pdf-parse failed:', err.message || err);
    throw new Error(`PDF parsing failed: ${err.message || err}`);
  }
}

/**
 * Step 2c: Extract text from a DOCX Buffer using mammoth.
 */
async function extractFromDocxBuffer(buffer: Buffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value; // plain text
  } catch (err: any) {
    console.error('[extractFromDocxBuffer] mammoth error:', err.message || err);
    throw new Error(`DOCX parsing failed: ${err.message || err}`);
  }
}

/**
 * Step 2d: Extract text from a DOC Buffer using textract.
 * textract.detect() will automatically spawn the correct parser
 * (on mac/linux it may rely on antiword or catdoc; ensure those are installed if needed).
 */
function extractFromDocBuffer(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    // textract.fromBufferWithMime(mime, buffer, options, callback)
    // For .doc, mime type is 'application/msword'
    textract.fromBufferWithMime('application/msword', buffer, {}, (err, text) => {
      if (err) {
        console.error('[extractFromDocBuffer] textract error:', err);
        reject(new Error(`DOC parsing failed: ${err.message || err}`));
      } else {
        resolve(text ?? '');
      }
    });
  });
}

/**
 * Step 2e: Extract text from a TXT Buffer: just decode as UTF-8.
 */
function extractFromTxtBuffer(buffer: Buffer): string {
  return buffer.toString('utf8');
}


/**
 * Extracts all cell text from an Excel buffer (XLSX or XLS) using xlsx.
 * Returns concatenated text from every sheet and every cell, separated by spaces/newlines.
 */
function extractFromXlsxBuffer(xlsxBuffer: Buffer): string {
  // Read the workbook from the buffer
  const workbook = XLSX.read(xlsxBuffer, { type: 'buffer' });
  let fullText = '';

  // Iterate every sheet
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    // Convert sheet to JSON array of row objects
    const rows: any[] = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false });
    // rows is an array of arrays (each inner array = one row's cells)
    for (const row of rows) {
      // `row` is like ['Cell A1', 'Cell B1', ...]
      const rowText = (row as any[]).map((cell) => (cell ?? '').toString()).join(' ');
      fullText += rowText + '\n';
    }
    fullText += '\n';
  }

  return fullText;
}


/**
 * Step 2f: Extract text from a PPTX Buffer using textract.
 * Mimetype for .pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
 */
function extractFromPptxBuffer(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    textract.fromBufferWithMime(
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      buffer,
      {},
      (err, text) => {
        if (err) {
          console.error('[extractFromPptxBuffer] textract error:', err);
          reject(new Error(`PPTX parsing failed: ${err.message || err}`));
        } else {
          resolve(text ?? '');
        }
      }
    );
  });
}

/**
 * Step 2g: Extract text from a PPT Buffer using textract.
 * Mimetype for .ppt: 'application/vnd.ms-powerpoint'
 */
function extractFromPptBuffer(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    textract.fromBufferWithMime('application/vnd.ms-powerpoint', buffer, {}, (err, text) => {
      if (err) {
        console.error('[extractFromPptBuffer] textract error:', err);
        reject(new Error(`PPT parsing failed: ${err.message || err}`));
      } else {
        resolve(text ?? '');
      }
    });
  });
}


/**
 * Main entry point: determine extension and dispatch to the correct extractor.
 *
 * Supported extensions:
 *   - .pdf   → pdf-parse
 *   - .xlsx, .xls, .csv  → xlsx
 *   - .docx  → mammoth
 *   - .doc   → textract (application/msword)
 *   - .txt   → UTF-8 decode
 *   - .pptx  → textract (application/vnd.openxmlformats-officedocument.presentationml.presentation)
 *   - .ppt   → textract (application/vnd.ms-powerpoint)
 *
 * Throws if the extension is unsupported or if any extractor fails.
 */
export async function extractTextFromUrl(fileLink: string): Promise<string> {
  // 1) Fetch raw Buffer (local disk or remote)
  const buffer = await fetchFileBuffer(fileLink);

  // 2) Determine extension from URL path
  const parsed = new URL(fileLink, 'http://localhost'); // base only matters if relative
  const ext = path.extname(parsed.pathname).toLowerCase();

   if (ext === '.pdf') {
    return extractFromPdfBuffer(buffer);
  } else if (ext === '.xlsx' || ext === '.xls' || ext === '.csv') {
    return extractFromXlsxBuffer(buffer);
  } else if (ext === '.docx') {
    return extractFromDocxBuffer(buffer);
  } else if (ext === '.doc') {
    return extractFromDocBuffer(buffer);
  } else if (ext === '.txt') {
    return extractFromTxtBuffer(buffer);
  } else if (ext === '.pptx') {
    return extractFromPptxBuffer(buffer);
  } else if (ext === '.ppt') {
    return extractFromPptBuffer(buffer);
  }  else {
    throw new Error(
      `Unsupported extension "${ext}". Supported: .pdf, .xlsx, .xls, .csv, .docx, .doc, .txt.`
    );
  }
}
