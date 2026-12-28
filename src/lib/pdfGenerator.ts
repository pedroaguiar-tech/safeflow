import { jsPDF } from 'jspdf';
import type { SessionData } from '@/types/safeflow';
import { getTemplateById } from '@/lib/templates';

const PDF_COLORS = {
  PRIMARY: [15, 23, 42] as [number, number, number], // Slate 900
  ACCENT: [5, 150, 105] as [number, number, number], // Emerald 600
  MUTED: [100, 116, 139] as [number, number, number], // Slate 500
  BORDER: [226, 232, 240] as [number, number, number], // Slate 200
  SURFACE: [248, 250, 252] as [number, number, number], // Slate 50
  TEXT: [30, 41, 59] as [number, number, number], // Slate 800
};

export function formatHandoffSummaryText(session: SessionData): string {
  const template = getTemplateById(session.department);
  const now = new Date().toLocaleString('pt-BR');
  const totalMasked = Object.keys(session.vault).length;

  const lines: string[] = [
    `*SAFEFLOW — PROTOCOLO ${session.protocolCode}*`,
    `Área: ${template.name}`,
    `Data/Hora: ${now}`,
  ];

  if (session.responsibleName.trim()) {
    lines.push(`Responsável: ${session.responsibleName.trim()}`);
  }

  lines.push(`Segurança: 100% Local (${totalMasked} item(ns) protegido(s))`);
  if (session.redactedImageDataUrl) {
    lines.push('Anexo visual: Print blindado incluído no PDF');
  }
  lines.push('');

  for (const field of template.fields) {
    const value = session.handoffFields[field.key]?.trim();
    if (value) {
      lines.push(`*${field.label}:*`);
      lines.push(value);
      lines.push('');
    }
  }

  if (session.checklist.length > 0) {
    lines.push('*Checklist de Entrega:*');
    for (const item of session.checklist) {
      lines.push(`${item.completed ? '[x]' : '[ ]'} ${item.label}`);
    }
    lines.push('');
  }

  if (session.maskedText.trim()) {
    lines.push('*Conteúdo / Log Blindado:*');
    lines.push(session.maskedText.trim());
  }

  return lines.join('\n').trim();
}

export function downloadReceiptPdf(session: SessionData): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const template = getTemplateById(session.department);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = 18;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY + neededHeight > pageHeight - 16) {
      doc.addPage();
      cursorY = 18;
    }
  };

  // Header Banner
  doc.setFillColor(...PDF_COLORS.PRIMARY);
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SafeFlow', margin, 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text('Comprovante de Entrega • Processamento 100% Local', margin, 20);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(session.protocolCode, pageWidth - margin, 13, { align: 'right' });

  doc.setTextColor(...PDF_COLORS.ACCENT);
  doc.setFontSize(8.5);
  doc.text('ZERO VAZAMENTO • CLIENT-SIDE', pageWidth - margin, 20, { align: 'right' });

  cursorY = 38;

  // Metadata Box
  const now = new Date().toLocaleString('pt-BR');
  const totalMasked = Object.keys(session.vault).length;

  doc.setFillColor(...PDF_COLORS.SURFACE);
  doc.setDrawColor(...PDF_COLORS.BORDER);
  doc.roundedRect(margin, cursorY, contentWidth, 22, 2, 2, 'FD');

  doc.setTextColor(...PDF_COLORS.MUTED);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('ÁREA / TEMPLATE', margin + 4, cursorY + 6.5);
  doc.text('DATA / HORA', margin + 62, cursorY + 6.5);
  doc.text('DADOS PROTEGIDOS', margin + 120, cursorY + 6.5);

  doc.setTextColor(...PDF_COLORS.TEXT);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(template.name, margin + 4, cursorY + 12.5);
  doc.text(now, margin + 62, cursorY + 12.5);
  doc.text(`${totalMasked} item(ns) mascarado(s)`, margin + 120, cursorY + 12.5);

  if (session.responsibleName.trim()) {
    doc.setFontSize(8.5);
    doc.setTextColor(...PDF_COLORS.MUTED);
    doc.text(`Responsável: ${session.responsibleName.trim()}`, margin + 4, cursorY + 18.5);
  }

  cursorY += 30;

  // Handoff Fields
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...PDF_COLORS.PRIMARY);
  doc.text('Resumo da Entrega', margin, cursorY);
  cursorY += 3;

  doc.setDrawColor(...PDF_COLORS.ACCENT);
  doc.setLineWidth(0.5);
  doc.line(margin, cursorY, margin + 36, cursorY);
  cursorY += 7;

  for (const field of template.fields) {
    const value = session.handoffFields[field.key]?.trim();
    if (!value) continue;

    const wrappedLines = doc.splitTextToSize(value, contentWidth - 4) as string[];
    const blockHeight = 7 + wrappedLines.length * 4.8;
    ensureSpace(blockHeight + 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...PDF_COLORS.MUTED);
    doc.text(field.label.toUpperCase(), margin, cursorY);
    cursorY += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...PDF_COLORS.TEXT);
    doc.text(wrappedLines, margin, cursorY);
    cursorY += wrappedLines.length * 4.8 + 5;
  }

  // Checklist
  if (session.checklist.length > 0) {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...PDF_COLORS.PRIMARY);
    doc.text('Checklist de Conferência', margin, cursorY);
    cursorY += 3;

    doc.setDrawColor(...PDF_COLORS.ACCENT);
    doc.line(margin, cursorY, margin + 46, cursorY);
    cursorY += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);

    for (const item of session.checklist) {
      const wrappedLabel = doc.splitTextToSize(item.label, contentWidth - 8) as string[];
      ensureSpace(wrappedLabel.length * 5 + 3);

      doc.setTextColor(...(item.completed ? PDF_COLORS.ACCENT : PDF_COLORS.MUTED));
      doc.setFont('helvetica', 'bold');
      doc.text(item.completed ? '[X]' : '[  ]', margin, cursorY);

      doc.setTextColor(...PDF_COLORS.TEXT);
      doc.setFont('helvetica', 'normal');
      doc.text(wrappedLabel, margin + 8, cursorY);
      cursorY += wrappedLabel.length * 5 + 2;
    }
    cursorY += 4;
  }

  // Masked Content Preview
  if (session.maskedText.trim()) {
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...PDF_COLORS.PRIMARY);
    doc.text('Anexo / Conteúdo Blindado', margin, cursorY);
    cursorY += 3;

    doc.setDrawColor(...PDF_COLORS.ACCENT);
    doc.line(margin, cursorY, margin + 48, cursorY);
    cursorY += 7;

    const sanitizedLines = doc.splitTextToSize(
      session.maskedText.trim(),
      contentWidth - 8
    ) as string[];

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...PDF_COLORS.TEXT);

    for (const line of sanitizedLines) {
      ensureSpace(5);
      doc.text(line, margin + 3, cursorY);
      cursorY += 4.2;
    }
    cursorY += 6;
  }

  // Redacted Image Attachment
  if (session.redactedImageDataUrl) {
    try {
      const imgProps = doc.getImageProperties(session.redactedImageDataUrl);
      const maxImgWidth = contentWidth;
      const maxImgHeight = pageHeight - 44;

      let imgWidth = maxImgWidth;
      let imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      if (imgHeight > maxImgHeight) {
        imgHeight = maxImgHeight;
        imgWidth = (imgProps.width * imgHeight) / imgProps.height;
      }

      ensureSpace(imgHeight + 18);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...PDF_COLORS.PRIMARY);
      doc.text('Anexo Visual (Print Blindado)', margin, cursorY);
      cursorY += 3;

      doc.setDrawColor(...PDF_COLORS.ACCENT);
      doc.line(margin, cursorY, margin + 52, cursorY);
      cursorY += 6;

      const offsetX = margin + (contentWidth - imgWidth) / 2;
      doc.setDrawColor(...PDF_COLORS.BORDER);
      doc.rect(offsetX - 0.5, cursorY - 0.5, imgWidth + 1, imgHeight + 1);
      doc.addImage(
        session.redactedImageDataUrl,
        'PNG',
        offsetX,
        cursorY,
        imgWidth,
        imgHeight
      );
      cursorY += imgHeight + 6;
    } catch {
      // Se a imagem estiver corrompida ou em formato inválido, segue gerando o PDF normalmente
    }
  }

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...PDF_COLORS.MUTED);
    doc.text(
      `Gerado localmente pelo SafeFlow • Nenhum dado foi enviado para servidores • Página ${page} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  doc.save(`${session.protocolCode}_safeflow.pdf`);
}