'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { StepGuide } from '@/components/StepGuide';
import { DEPARTMENT_TEMPLATES, getTemplateById } from '@/lib/templates';
import type { ChecklistItem, DepartmentId, SessionData } from '@/types/safeflow';

interface StepHandoffProps {
  session: SessionData;
  onUpdateSession: (updates: Partial<SessionData>) => void;
  onBack: () => void;
  onNext: () => void;
}

export function StepHandoff({
  session,
  onUpdateSession,
  onBack,
  onNext,
}: StepHandoffProps) {
  const [newItemLabel, setNewItemLabel] = useState('');
  const activeTemplate = getTemplateById(session.department);

  const handleSelectDepartment = (departmentId: DepartmentId) => {
    const template = getTemplateById(departmentId);
    const defaultChecklist: ChecklistItem[] = template.defaultChecklist.map(
      (label, index) => ({
        id: `${departmentId}-${index}-${Date.now()}`,
        label,
        completed: false,
      })
    );

    onUpdateSession({
      department: departmentId,
      handoffFields: {},
      checklist: defaultChecklist,
    });
  };

  const handleFieldChange = (key: string, value: string) => {
    onUpdateSession({
      handoffFields: {
        ...session.handoffFields,
        [key]: value,
      },
    });
  };

  const handleToggleItem = (id: string) => {
    onUpdateSession({
      checklist: session.checklist.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    });
  };

  const handleRemoveItem = (id: string) => {
    onUpdateSession({
      checklist: session.checklist.filter((item) => item.id !== id),
    });
  };

  const handleAddItem = () => {
    const trimmed = newItemLabel.trim();
    if (!trimmed) return;

    const newItem: ChecklistItem = {
      id: `custom-${Date.now()}`,
      label: trimmed,
      completed: false,
    };

    onUpdateSession({
      checklist: [...session.checklist, newItem],
    });
    setNewItemLabel('');
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          2. Passagem de Bastão (Protocolo Vivo)
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Escolha o modelo da sua área e preencha apenas o essencial para quem vai assumir.
        </p>

        <div className="mt-4">
          <StepGuide
            steps={[
              'Escolha o modelo da sua área (Tech / QA, Escritório / Adm, Operação / Estoque ou Genérico).',
              'Preencha apenas os campos essenciais para quem vai assumir a tarefa ou turno.',
              'Marque os itens do checklist de conferência — adicione ou remova itens se precisar.',
            ]}
            tip="Se voltar para o Passo 1, os dados já preenchidos aqui continuam salvos na sessão."
          />
        </div>

        {/* Department Selector */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DEPARTMENT_TEMPLATES.map((template) => {
            const isSelected = session.department === template.id;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => handleSelectDepartment(template.id)}
                className={`rounded-xl border p-3.5 text-left transition ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <p
                  className={`text-sm font-semibold ${
                    isSelected ? 'text-emerald-900' : 'text-slate-900'
                  }`}
                >
                  {template.name}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {template.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Responsible Name */}
        <div className="mt-6">
          <label
            htmlFor="responsible-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Seu nome / responsável (opcional)
          </label>
          <input
            id="responsible-name"
            type="text"
            value={session.responsibleName}
            onChange={(e) => onUpdateSession({ responsibleName: e.target.value })}
            placeholder="Ex: Pedro Aguiar — Turno Tarde"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Dynamic Template Fields */}
        <div className="mt-5 space-y-4">
          {activeTemplate.fields.map((field) => (
            <div key={field.key}>
              <label
                htmlFor={`field-${field.key}`}
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {field.label}
              </label>
              {field.multiline ? (
                <textarea
                  id={`field-${field.key}`}
                  rows={3}
                  value={session.handoffFields[field.key] ?? ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              ) : (
                <input
                  id={`field-${field.key}`}
                  type="text"
                  value={session.handoffFields[field.key] ?? ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              )}
            </div>
          ))}
        </div>

        {/* Checklist */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Checklist rápido de conferência
          </h3>

          <ul className="mt-3 space-y-2">
            {session.checklist.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 shadow-xs"
              >
                <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => handleToggleItem(item.id)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className={item.completed ? 'line-through text-slate-400' : ''}>
                    {item.label}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  className="rounded p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  title="Remover item"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={newItemLabel}
              onChange={(e) => setNewItemLabel(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddItem();
                }
              }}
              placeholder="Adicionar novo item ao checklist..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Ir para Comprovante
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}