'use client';

import { ShieldCheck, Trash2 } from 'lucide-react';

interface TopbarProps {
  onResetSession: () => void;
}

export function Topbar({ onResetSession }: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
              SafeFlow
            </h1>
            <p className="text-xs text-slate-500">
              Blindar. Entregar. Comprovar.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            100% Local • Zero Vazamento
          </span>

          <button
            type="button"
            onClick={onResetSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            title="Apagar todos os dados desta sessão da memória"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpar sessão
          </button>
        </div>
      </div>
    </header>
  );
}