'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  FileDown,
  ShieldCheck,
} from 'lucide-react';
import { StepGuide } from '@/components/StepGuide';
import {
  downloadReceiptPdf,
  formatHandoffSummaryText,
} from '@/lib/pdfGenerator';
import { getTemplateById } from '@/lib/templates';
import type { SessionData } from '@/types/safeflow';

interface StepReceiptProps {
  session: SessionData;
  onBack: () => void;
}

export function StepReceipt({ session, onBack }: StepReceiptProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);

  const activeTemplate = getTemplateById(session.department);
  const totalMasked = Object.keys(session.vault).length;

  const summaryText = useMemo(
    () => formatHandoffSummaryText(session),
    [session]
  );

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(summaryText);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 1800);
  };

  const handleDownloadPdf = () => {
    downloadReceiptPdf(session);
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              3. Comprovante de Entrega (Audit-Ready)
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pronto para enviar no WhatsApp, e-mail ou baixar como PDF executivo.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            {session.protocolCode}
          </div>
        </div>

        <div className="mt-4">
          <StepGuide
            steps={[
              'Confira o código de protocolo gerado e o resumo dos dados protegidos e checklist.',
              'Clique em "Copiar resumo" para colar direto no WhatsApp, Teams ou e-mail.',
              'Clique em "Baixar PDF Executivo" para gerar um comprovante pronto para anexar ou arquivar.',
            ]}
            tip="Nenhum dado original vai para o resumo ou para o PDF — apenas os placeholders blindados."
          />
        </div>

        {/* Summary Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-500">Área / Template</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {activeTemplate.name}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-500">Dados protegidos</p>
            <p className="mt-1 text-sm font-semibold text-emerald-700">
              {totalMasked} item(ns) mascarado(s)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-medium text-slate-500">Checklist concluído</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {session.checklist.filter((item) => item.completed).length} de{' '}
              {session.checklist.length}
            </p>
          </div>
        </div>

        {/* Text Preview */}
        <div className="mt-5">
          <label
            htmlFor="receipt-preview"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Prévia do texto formatado
          </label>
          <textarea
            id="receipt-preview"
            rows={14}
            readOnly
            value={summaryText}
            className="w-full rounded-xl border border-slate-200 bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Texto copiado!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copiar resumo
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <FileDown className="h-4 w-4" />
              Baixar PDF Executivo
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}