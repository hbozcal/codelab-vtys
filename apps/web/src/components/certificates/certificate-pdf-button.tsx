"use client";

import { Button } from "@/components/ui/button";

type Props = {
  displayName: string;
  track: string;
  score: number;
  code: string;
  issuedAt: string;
};

export function CertificatePdfButton(props: Props) {
  const download = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    doc.setFillColor(4, 170, 109);
    doc.rect(0, 0, w, 18, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text("CodeLab VTYS — Sertifika", 14, 12);

    doc.setTextColor(30, 30, 30);
    doc.setFontSize(28);
    doc.text("Katılım Belgesi", w / 2, 42, { align: "center" });

    doc.setFontSize(16);
    doc.text(props.displayName, w / 2, 58, { align: "center" });
    doc.setFontSize(12);
    doc.text(
      `${props.track.toUpperCase()} track sınavını %${props.score} ile tamamladı.`,
      w / 2,
      68,
      { align: "center" }
    );
    doc.text(`Doğrulama kodu: ${props.code}`, w / 2, 78, { align: "center" });
    doc.text(`Tarih: ${props.issuedAt}`, w / 2, 86, { align: "center" });

    doc.setDrawColor(4, 170, 109);
    doc.rect(10, 24, w - 20, h - 34);

    doc.save(`codelab-certificate-${props.code}.pdf`);
  };

  return (
    <Button type="button" onClick={() => void download()}>
      PDF indir
    </Button>
  );
}