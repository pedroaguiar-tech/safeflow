'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';

interface StepGuideProps {
  title?: string;
  steps: readonly string[];
  tip?: string;
}

export function StepGuide({
  title = 'Como funciona esta etapa?',
  steps,
  tip,
}: StepGuideProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-xs font-medium text-slate-700 transition hover:bg-slate-100"
      >
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 text-emerald-600" />
          {title}
        </span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <ol className="list-inside list-decimal space-y-1.5">
            {steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>

          {tip && (
            <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
              <strong className="font-semibold">Dica:</strong> {tip}
            </p>
          )}
        </div>
      )}
    </div>
  );
}