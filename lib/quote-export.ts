/** พิมพ์เอกสารใบเสนอราคาในหน้าปัจจุบัน */
export function printQuoteDocument() {
  window.print();
}

/** ส่งออก #quote-document เป็น PDF */
export async function downloadQuotePdf(fileName = "quotation") {
  const el = document.getElementById("quote-document");
  if (!el) {
    throw new Error("ไม่พบเอกสารใบเสนอราคาสำหรับส่งออก");
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const canvas = await html2canvas(el, {
    scale: 2,
    backgroundColor: "#ffffff",
    useCORS: true,
  });
  const img = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth - 16;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 8;

  pdf.addImage(img, "PNG", 8, position, imgWidth, imgHeight);
  heightLeft -= pageHeight - 16;
  while (heightLeft > 0) {
    position = heightLeft - imgHeight + 8;
    pdf.addPage();
    pdf.addImage(img, "PNG", 8, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - 16;
  }

  const safeName = fileName.replace(/[^\w\-ก-๙]+/g, "_");
  pdf.save(`${safeName || "quotation"}.pdf`);
}
