/** อ่าน JSON จาก Response อย่างปลอดภัย — ไม่พังเมื่อ body ว่าง/ไม่ใช่ JSON */
export async function readResponseJson<T = Record<string, unknown>>(
  res: Response,
): Promise<T> {
  const text = await res.text();
  if (!text.trim()) {
    return {
      error: res.ok
        ? "เซิร์ฟเวอร์ตอบกลับว่างเปล่า"
        : `คำขอล้มเหลว (รหัส ${res.status})`,
    } as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return {
      error: res.ok
        ? "รูปแบบข้อมูลจากเซิร์ฟเวอร์ไม่ถูกต้อง"
        : text.slice(0, 180) || `คำขอล้มเหลว (รหัส ${res.status})`,
    } as T;
  }
}
