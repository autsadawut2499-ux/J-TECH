type Step = "form" | "preview";

type Props = {
  step: Step;
  formLabel?: string;
  previewLabel?: string;
};

/** แถบขั้นตอน: กรอกข้อมูล → ตรวจตัวอย่าง (ก่อนพิมพ์/บันทึก) */
export function DocumentWorkflowSteps({
  step,
  formLabel = "1. กรอกข้อมูล",
  previewLabel = "2. ตรวจตัวอย่างเอกสาร",
}: Props) {
  const steps: Array<{ id: Step; label: string }> = [
    { id: "form", label: formLabel },
    { id: "preview", label: previewLabel },
  ];

  return (
    <ol className="flex flex-wrap items-center gap-2 print:hidden">
      {steps.map((item, index) => {
        const active = step === item.id;
        const done = step === "preview" && item.id === "form";
        return (
          <li key={item.id} className="flex items-center gap-2">
            {index > 0 ? (
              <span className="text-[var(--muted)]" aria-hidden>
                →
              </span>
            ) : null}
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                active
                  ? "bg-[var(--blue)] text-white"
                  : done
                    ? "bg-[var(--light-blue)] text-[var(--blue)]"
                    : "bg-[var(--panel-soft)] text-[var(--muted)]"
              }`}
            >
              {item.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
