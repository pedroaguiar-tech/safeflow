'use client';

import { useEffect, useState } from 'react';
import { Stepper } from '@/components/Stepper';
import { StepHandoff } from '@/components/StepHandoff';
import { StepReceipt } from '@/components/StepReceipt';
import { StepShield } from '@/components/StepShield';
import { Topbar } from '@/components/Topbar';
import { generateProtocolCode } from '@/lib/masker';
import { getTemplateById } from '@/lib/templates';
import type { ChecklistItem, SessionData, StepNumber } from '@/types/safeflow';

function createInitialSession(protocolCode: string = 'SF-LOCAL'): SessionData {
  const defaultTemplate = getTemplateById('tech');
  const initialChecklist: ChecklistItem[] = defaultTemplate.defaultChecklist.map(
    (label, index) => ({
      id: `init-${index}`,
      label,
      completed: false,
    })
  );

  return {
    rawText: '',
    maskedText: '',
    customTerms: '',
    vault: {},
    counts: {},
    department: 'tech',
    responsibleName: '',
    handoffFields: {},
    checklist: initialChecklist,
    protocolCode,
  };
}

export default function HomePage() {
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [session, setSession] = useState<SessionData>(() =>
    createInitialSession()
  );

  useEffect(() => {
    setSession((prev) => ({
      ...prev,
      protocolCode: generateProtocolCode(),
    }));
  }, []);

  const handleUpdateSession = (updates: Partial<SessionData>) => {
    setSession((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const handleResetSession = () => {
    setSession(createInitialSession(generateProtocolCode()));
    setCurrentStep(1);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Topbar onResetSession={handleResetSession} />

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <Stepper currentStep={currentStep} onSelectStep={setCurrentStep} />

        {currentStep === 1 && (
          <StepShield
            session={session}
            onUpdateSession={handleUpdateSession}
            onNext={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 2 && (
          <StepHandoff
            session={session}
            onUpdateSession={handleUpdateSession}
            onBack={() => setCurrentStep(1)}
            onNext={() => setCurrentStep(3)}
          />
        )}

        {currentStep === 3 && (
          <StepReceipt
            session={session}
            onBack={() => setCurrentStep(2)}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        SafeFlow • Processamento 100% client-side • Nenhum dado sai do seu dispositivo
      </footer>
    </div>
  );
}