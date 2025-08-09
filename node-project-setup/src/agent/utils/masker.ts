const aadhaarRegex = /\d{4} \d{4} \d{4}/g;
const panRegex = /[A-Z]{5}[0-9]{4}[A-Z]/g;
const emailRegex = /[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;

export function maskSensitiveData(text: string): string {
  return text
    .replace(aadhaarRegex, "XXXX XXXX XXXX")
    .replace(panRegex, "XXXXX9999X")
    .replace(emailRegex, "redacted@email.com");
}
