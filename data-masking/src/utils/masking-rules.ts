export interface MaskingRule {
  name: string;
  pattern: string;
  replacement?: string;
  replacementFunction?: string;
}

export const maskingRules: MaskingRule[] = [
  {
    name: 'Aadhaar',
    pattern: '\\b(\\d{4})[\\s-]?(\\d{4})[\\s-]?(\\d{4})\\b',
    replacement: 'XXXX XXXX $3',
  },
  {
    name: 'Credit Card',
    pattern: '\\b(\\d{4})[\\s-]?(\\d{4})[\\s-]?(\\d{4})[\\s-]?(\\d{4})\\b',
    replacement: 'XXXX XXXX XXXX $4',
  },
  {
    name: 'CVV',
    pattern: '\\bCVV[:\\s]*\\d{3}\\b',
    replacement: 'CVV: XXX',
  },
  {
    name: 'Expiry',
    pattern: '\\bExpiry[:\\s]*((0[1-9]|1[0-2])/?(\\d{2,4}))\\b',
    replacement: 'Expiry: XX/XX',
  },
  {
    name: 'IFSC',
    pattern: '\\b[A-Z]{4}0[A-Z0-9]{6}\\b',
    replacement: 'XXXX0XXXXXX',
  },
  {
    name: 'PAN',
    pattern: '\\b([A-Z]{5})(\\d{4})([A-Z])\\b',
    replacement: '$1XXXXXX$3',
  },
  {
    name: 'Passport',
    pattern: '\\b([A-Z])\\d{7}\\b',
    replacement: '$1XXXXXXX',
  },
  {
    name: 'UPI',
    pattern: '\\b([a-zA-Z0-9.\\-_]{2,})@([a-zA-Z]{2,})\\b',
    replacementFunction: "(match, user, domain) => `${'*'.repeat(user.length)}@${domain}`",
  },
  {
    name: 'Email',
    pattern: '\\b([a-zA-Z0-9._%+-]{2,})([a-zA-Z0-9._%+-]{2})@([a-zA-Z0-9.-]+\\.[a-z]{2,})\\b',
    replacementFunction: "(match, p1, last2, domain) => `${'*'.repeat(p1.length)}${last2}@${domain}`",
  },
  {
    name: 'Phone',
    pattern: '\\+91[-\\s]?(\\d{6})(\\d{4})\\b',
    replacement: '+91-XXXXXX$2',
  },
  {
    name: 'SSN',
    pattern: '\\b(\\d{3})-(\\d{2})-(\\d{4})\\b',
    replacement: 'XXX-XX-$3',
  },
  {
    name: 'Password',
    pattern: '\\bPassword[:\\s]*([^\\s]+)',
    replacement: 'Password: XXXXXXX',
  },
  {
    name: 'IP Address',
    pattern: '\\b\\d{1,3}(\\.\\d{1,3}){3}\\b',
    replacement: 'XXX.XXX.XXX.XXX',
  },
  {
    name: 'MAC Address',
    pattern: '\\b([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})\\b',
    replacement: 'XX:XX:XX:XX:XX:XX',
  },
  {
    name: 'DOB YYYY-MM-DD',
    pattern: '\\b(Date of Birth|DOB)[:\\s]*(\\d{4})[-/](\\d{2})[-/](\\d{2})\\b',
    replacement: '$1: XXXX-XX-XX',
  },
  {
    name: 'DOB DD-MM-YYYY',
    pattern: '\\b(Date of Birth|DOB)[:\\s]*(\\d{2})[-/](\\d{2})[-/](\\d{4})\\b',
    replacement: '$1: XX/XX/XXXX',
  },
  {
    name: 'DOB DD-MMM-YYYY',
    pattern: '\\b(Date of Birth|DOB)[:\\s]*(\\d{2})[-/]([a-zA-Z]{3})[-/](\\d{4})\\b',
    replacement: '$1: XX-XXX-XXXX',
  },
  {
    name: 'DOB DD-MMM-YYYY (with full date)',
    pattern: '\\b(\\d{2})[-/]([a-zA-Z]{3})[-/](\\d{4})\\b',
    replacement: 'XX-XXX-XXXX',
  },
  {
    name: 'DOB DD-MMM-YYYY',
    pattern: '\\b(Date of Birth|DOB)[:\\s]*(\\d{2})[-/]([a-zA-Z]{3})[-/](\\d{4})\\b',
    replacement: '$1: XX-XXX-XXXX',
  },
  {
    name: 'Generic DD-MMM-YYYY',
    pattern: '\\b(\\d{2})[-/]([a-zA-Z]{3})[-/](\\d{4})\\b',
    replacement: 'XX-XXX-XXXX',
  },
  {
    name: 'Driving License (India)',
    pattern: '\\b([A-Z]{2}\\d{2})(\\d{11})\\b',
    replacement: '$1XXXXXXXXXXX',
  },
  {
    name: 'Driving License (US - alphanumeric)',
    pattern: '\\b([A-Z0-9]{1,9})\\b',
    replacementFunction: "(match) => match.length >= 6 && match.length <= 9 ? '*'.repeat(match.length) : match",
  },
  {
    name: 'Driving License (UK)',
    pattern: '\\b([A-Z]{5})(\\d{6})([A-Z]{2})(\\d{2})\\b',
    replacement: '$1XXXXXX$3$4',
  },
  {
    name: 'Generic Driving License',
    pattern: '\\bDL[-\\s]?[A-Z0-9]{5,15}\\b',
    replacement: 'DL-XXXXXXXXXXX',
  },
  {
    name: 'Driving License (India - formatted)',
    pattern: '\\b([A-Z]{2})(\\d{2})[\\s-]?(\\d{11})\\b',
    replacement: '$1$2XXXXXXXXXXX',
  }
  
  
];
