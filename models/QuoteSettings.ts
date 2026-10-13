import { Schema, models, model } from "mongoose";

export interface IQuoteSettings {
  key: string;
  vatPercent: number;
  companyName: string;
  companyAddress: string;
  companyTaxId: string;
  companyPhone: string;
  companyEmail: string;
  /** อีเมลหลักสำหรับติดต่อทั่วไป */
  mainEmail: string;
  /** อีเมลแผนกขาย */
  salesEmail: string;
  /** อีเมลแผนกสนับสนุน */
  supportEmail: string;
  /** ชื่อผู้ออกใบ (ถ้าว่างใช้ชื่อบริษัท) */
  issuerName: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  /** เบอร์โทรปุ่มติดต่อลอย (ถ้าว่างใช้ companyPhone) */
  floatingContactPhone: string;
  /** ลิงก์หรือ Line ID ของ Official Account */
  lineOfficialUrl: string;
  quotePrefix: string;
  validityDays: number;
  footerNote: string;
  introNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuoteSettingsSchema = new Schema<IQuoteSettings>(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    vatPercent: { type: Number, default: 7 },
    companyName: {
      type: String,
      default: "บริษัท เจที แอบโซลูท จำกัด",
    },
    companyAddress: {
      type: String,
      default: "ขอนแก่น ประเทศไทย",
    },
    companyTaxId: { type: String, default: "" },
    companyPhone: { type: String, default: "" },
    companyEmail: { type: String, default: "" },
    mainEmail: { type: String, default: "info@jt-absolute.com" },
    salesEmail: { type: String, default: "Sales@jt-absolute.com" },
    supportEmail: { type: String, default: "Support@jt-absolute.com" },
    issuerName: { type: String, default: "" },
    bankName: { type: String, default: "" },
    bankAccountName: { type: String, default: "" },
    bankAccountNumber: { type: String, default: "" },
    floatingContactPhone: { type: String, default: "" },
    lineOfficialUrl: { type: String, default: "" },
    quotePrefix: { type: String, default: "JTQ" },
    validityDays: { type: Number, default: 30 },
    footerNote: {
      type: String,
      default:
        "ราคาเป็นราคาประมาณการ อาจปรับตามหน้างานจริงหลังสำรวจ ใบเสนอราคานี้มีอายุตามที่ระบุ",
    },
    introNote: {
      type: String,
      default:
        "เลือกแพ็กเกจหรือกำหนดจำนวนกล้อง พร้อมตัวเลือกไม้กั้นและบริการเสริม — ระบบคำนวณราคาแบบเรียลไทม์",
    },
  },
  { timestamps: true },
);

export const QuoteSettings =
  models.QuoteSettings ||
  model<IQuoteSettings>("QuoteSettings", QuoteSettingsSchema);
