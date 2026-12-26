'use client';

import { Check, ClipboardList, FileCheck2, Shield } from 'lucide-react';
import type { StepNumber } from '@/types/safeflow';

interface StepperProps {
  currentStep: StepNumber;
  onSelectStep: (step: StepNumber) => void;
}

interface StepDefinition {
  number: StepNumber;
  title: string;
  subtitle: string;
  icon: typeof Shield;
}

const STEPS: readonly StepDefinition[] = [
  {
    number: 1,
    title: 'Blindar Dados',
    subtitle: 'Escudo LGPD local',
    icon: Shield,
  },
  {
    number: 2,
    title: 'Montar Entrega',
    subtitle: 'Passagem de bastão',
    icon: ClipboardList,
  },
  {
    number: 3,
    title: 'Gerar Comprovante',
    subtitle: 'Texto ou PDF pronto',
    icon: FileCheck2,
  },
];

export function Stepper({ currentStep, onSelectStep }: StepperProps) {
  return (
    <nav aria-label="Etapas do SafeFlow" className="mb-6">
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;

          return (
            <li key={step.number}>
              <button
                type="button"
                onClick={() => onSelectStep(step.number)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                    : isCompleted
                      ? 'border-emerald-200 bg-emerald-50 text-slate-900 hover:border-emerald-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    isActive
                      ? 'bg-emerald-500 text-white'
                      : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-semibold ${
                      isActive ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {step.number}. {step.title}
                  </p>
                  <p
                    className={`truncate text-xs ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {step.subtitle}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}