'use client';

import { StepGuide } from '@/components/StepGuide';
import { ImageRedactor } from '@/components/ImageRedactor';
import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  Lock,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { maskSensitiveData, unmaskSensitiveData } from '@/lib/masker';
import type { SessionData } from '@/types/safeflow';

interface StepShieldProps {
  session: SessionData;
  onUpdateSession: (updates: Partial<SessionData>) => void;
  onNext: () => void;
}

const SAMPLE_TEXT = `Cliente: João da Silva
CPF: 123.456.789-00
CNPJ: 12.345.678/0001-99
E-mail: joao.silva@empresa.com.br
Telefone: (11) 98765-4321
Token: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
Senha: password=minhaSenhaSuperSecreta`;

export function StepShield({ session, onUpdateSession, onNext }: StepShieldProps) {
  const [returnInput, setReturnInput] = useState('');
  const [restoredOutput, setRestoredOutput] = useState('');
  const [copiedMasked, setCopiedMasked] = useState(false);
  const [copiedRestored, setCopiedRestored] = useState(false);
  const [showVault, setShowVault] = useState(false);

  const totalMasked = Object.keys(session.vault).length;
  const countEntries = Object.entries(session.counts);

  const handleMask = () => {
    if (!session.rawText.trim()) return;
    const result = maskSensitiveData(session.rawText, session.customTerms);
    onUpdateSession({
      maskedText: result.maskedText,
      vault: result.vault,
      counts: result.counts,
    });
  };

  const handleLoadSample = () => {
    onUpdateSession({
      rawText: SAMPLE_TEXT,
      customTerms: 'João da Silva',
    });
  };

  const handleCopy = async (text: string, target: 'masked' | 'restored') => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    if (target === 'masked') {
      setCopiedMasked(true);
      setTimeout(() => setCopiedMasked(false), 1800);
    } else {
      setCopiedRestored(true);
      setTimeout(() => setCopiedRestored(false), 1800);
    }
  };

  const handleUnmask = () => {
    if (!returnInput.trim()) return;
    const restored = unmaskSensitiveData(returnInput, session.vault);
    setRestoredOutput(restored);
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              1. Escudo LGPD (Blindagem Local)
            </h2>
            <p className="text-sm text-slate-500">
              Cole um texto, log, e-mail ou nota. Nenhum dado sai do seu navegador.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Carregar exemplo
          </button>
        </div>

        <StepGuide
          steps={[
            'Cole o texto original (log, e-mail ou nota) ou clique em "Carregar exemplo" para testar.',
            'Opcional: adicione nomes, clientes ou códigos extras separados por vírgula.',
            'Clique em "Blindar dados agora" — tudo acontece no seu navegador, sem enviar nada para servidores.',
            'Copie o texto blindado para usar em uma IA ou enviar a outro setor. Quando receber a resposta, use "Desmascarar retorno" para restaurar os dados originais.',
          ]}
          tip="Você pode abrir o mapa De-Para verde para conferir exatamente o que foi substituído."
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div>
            <label
              htmlFor="raw-text"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Texto original
            </label>
            <textarea
              id="raw-text"
              rows={9}
              value={session.rawText}
              onChange={(e) => onUpdateSession({ rawText: e.target.value })}
              placeholder="Cole aqui o texto com CPFs, e-mails, telefones, chaves de API, senhas..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3 font-mono text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="masked-text"
                className="text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Texto blindado (pronto para copiar)
              </label>
              <button
                type="button"
                onClick={() => handleCopy(session.maskedText, 'masked')}
                disabled={!session.maskedText}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedMasked ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copiar seguro
                  </>
                )}
              </button>
            </div>
            <textarea
              id="masked-text"
              rows={9}
              readOnly
              value={session.maskedText}
              placeholder="Clique em 'Blindar dados agora' para gerar a versão protegida..."
              className="w-full rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-emerald-300 outline-none"
            />
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="custom-terms"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Esconder também (opcional — nomes, clientes ou códigos separados por vírgula)
          </label>
          <input
            id="custom-terms"
            type="text"
            value={session.customTerms}
            onChange={(e) => onUpdateSession({ customTerms: e.target.value })}
            placeholder="Ex: João da Silva, Projeto Alpha, Loja 12"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleMask}
            disabled={!session.rawText.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            Blindar dados agora
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Ir para Montar Entrega
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {totalMasked > 0 && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <ShieldAlert className="h-4 w-4 text-emerald-600" />
                {totalMasked} dado(s) sensível(is) protegido(s) nesta sessão
              </div>
              <button
                type="button"
                onClick={() => setShowVault((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
              >
                <Eye className="h-3.5 w-3.5" />
                {showVault ? 'Ocultar mapa De-Para' : 'Ver mapa De-Para'}
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {countEntries.map(([label, count]) => (
                <span
                  key={label}
                  className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-emerald-800 shadow-xs"
                >
                  {label}: {count}
                </span>
              ))}
            </div>

            {showVault && (
              <div className="mt-3 max-h-40 overflow-y-auto rounded-lg border border-emerald-200 bg-white p-3 font-mono text-xs text-slate-700">
                {Object.entries(session.vault).map(([placeholder, original]) => (
                  <div key={placeholder} className="flex justify-between gap-4 py-0.5">
                    <span className="font-semibold text-emerald-700">{placeholder}</span>
                    <span className="truncate text-slate-500">{original}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Round-trip unmasking section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Unlock className="h-4 w-4 text-slate-700" />
          <h3 className="text-sm font-semibold text-slate-900">
            Desmascarar retorno (opcional)
          </h3>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          Usou o texto blindado em uma IA ou mandou para outro setor? Cole a resposta aqui
          para restaurar os valores reais localmente.
        </p>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <textarea
            rows={5}
            value={returnInput}
            onChange={(e) => setReturnInput(e.target.value)}
            placeholder="Cole aqui o texto com placeholders como [CPF_01] ou [EMAIL_01]..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3 font-mono text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
          />
          <textarea
            rows={5}
            readOnly
            value={restoredOutput}
            placeholder="O texto restaurado com os dados originais aparecerá aqui..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleUnmask}
            disabled={!returnInput.trim() || totalMasked === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar dados reais
          </button>

          <button
            type="button"
            onClick={() => handleCopy(restoredOutput, 'restored')}
            disabled={!restoredOutput}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copiedRestored ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar restaurado
              </>
            )}
          </button>
        </div>
      </div>

      {/* Image redaction section (Phase 2) */}
      <ImageRedactor
  onImageChange={(dataUrl) => onUpdateSession({ redactedImageDataUrl: dataUrl })}
/>
    </section>
  );
}