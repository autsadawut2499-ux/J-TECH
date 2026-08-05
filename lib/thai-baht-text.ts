const DIGITS = [
  "ศูนย์",
  "หนึ่ง",
  "สอง",
  "สาม",
  "สี่",
  "ห้า",
  "หก",
  "เจ็ด",
  "แปด",
  "เก้า",
];

function readBelowThousand(n: number): string {
  if (n <= 0) return "";
  let text = "";
  const hundred = Math.floor(n / 100);
  const ten = Math.floor((n % 100) / 10);
  const one = n % 10;

  if (hundred > 0) text += `${DIGITS[hundred]}ร้อย`;

  if (ten === 1) text += "สิบ";
  else if (ten === 2) text += "ยี่สิบ";
  else if (ten > 2) text += `${DIGITS[ten]}สิบ`;

  if (one === 1 && ten > 0) text += "เอ็ด";
  else if (one > 0) text += DIGITS[one];

  return text;
}

function readInteger(n: number): string {
  if (n === 0) return DIGITS[0];
  if (n < 1000) return readBelowThousand(n);

  const parts: string[] = [];
  let remaining = n;
  let millionLevel = 0;

  while (remaining > 0) {
    const group = remaining % 1_000_000;
    if (group > 0) {
      const thousands = Math.floor(group / 1000);
      const below = group % 1000;
      let chunk = "";
      if (thousands > 0) {
        chunk +=
          thousands === 1 ? "หนึ่งพัน" : `${readBelowThousand(thousands)}พัน`;
      }
      chunk += readBelowThousand(below);
      if (millionLevel > 0) chunk += "ล้าน".repeat(millionLevel);
      parts.unshift(chunk);
    } else if (millionLevel > 0 && remaining > 0) {
      // keep looping
    }
    remaining = Math.floor(remaining / 1_000_000);
    millionLevel += 1;
  }

  return parts.join("");
}

/** แปลงจำนวนเงินเป็นข้อความภาษาไทย เช่น "หนึ่งพันสองร้อยยี่สิบบาทถ้วน" */
export function bahtText(amount: number): string {
  const value = Math.round(Math.abs(Number(amount) || 0));
  if (value === 0) return "ศูนย์บาทถ้วน";
  return `${readInteger(value)}บาทถ้วน`;
}

/** รูปแบบตัวเลขแบบใบเสนอราคา 1,220.- */
export function formatQuoteMoney(amount: number): string {
  const n = Math.round(Number(amount) || 0);
  return `${new Intl.NumberFormat("en-US").format(n)}.-`;
}
