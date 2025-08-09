import fs from "fs";
import path from "path";
import chokidar from "chokidar";
import mammoth from "mammoth";
import xlsx from "xlsx";
import pdfParse from "pdf-parse";
import { maskSensitiveData } from "./utils/masker";

const watchDir = path.join(__dirname, "watched");

if (!fs.existsSync(watchDir)) fs.mkdirSync(watchDir);

console.log("[Agent] Watching:", watchDir);

chokidar.watch(watchDir).on("add", async (filePath: string) => {
  const ext = path.extname(filePath).toLowerCase();
  console.log("[Agent] Detected file:", filePath);
  try {
    let text = "";

    if (ext === ".docx") {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else if (ext === ".xlsx") {
      const workbook = xlsx.readFile(filePath);
      text = Object.values(workbook.Sheets)
        .map((sheet: any) => xlsx.utils.sheet_to_csv(sheet))
        .join("\n");
    } else if (ext === ".pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    } else {
      console.log("[Agent] Unsupported file type.");
      return;
    }

    const maskedText = maskSensitiveData(text);
    const outPath = path.join(
      __dirname,
      "output",
      path.basename(filePath) + ".masked.txt"
    );
    fs.writeFileSync(outPath, maskedText);
    console.log("[Agent] Masked output saved at:", outPath);
  } catch (err: any) {
    console.error("[Agent] Error processing file:", err.message);
  }
});
