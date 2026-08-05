type JsonLdProps = {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
};

/** ฝัง JSON-LD สำหรับ Search Engine โดยไม่กระทบ UI */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
