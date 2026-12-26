import type { DepartmentId, DepartmentTemplate } from '@/types/safeflow';

export const DEPARTMENT_TEMPLATES: readonly DepartmentTemplate[] = [
  {
    id: 'tech',
    name: 'Tech / QA',
    description: 'Passagem de bugs, logs sanitizados, deploys e evidências de teste.',
    fields: [
      {
        key: 'environment',
        label: 'Ambiente / Sistema',
        placeholder: 'Ex: Produção, Staging, App Mobile v2.1',
      },
      {
        key: 'summary',
        label: 'Resumo da tarefa ou incidente',
        placeholder: 'O que foi feito, corrigido ou testado...',
        multiline: true,
      },
      {
        key: 'pending',
        label: 'Pendências / Próximos passos',
        placeholder: 'O que o próximo dev/QA precisa assumir...',
        multiline: true,
      },
      {
        key: 'alerts',
        label: 'Alertas ou bloqueios',
        placeholder: 'Ex: Aguardando retorno da API de pagamento...',
        multiline: true,
      },
    ],
    defaultChecklist: [
      'Logs e chaves de API foram devidamente mascarados',
      'Comportamento reproduzido/validado no ambiente informado',
      'Próximo responsável sabe qual ação tomar',
    ],
  },
  {
    id: 'office',
    name: 'Escritório / Adm',
    description: 'Handoff de processos, contratos, e-mails e fechamentos administrativos.',
    fields: [
      {
        key: 'subject',
        label: 'Assunto / Processo',
        placeholder: 'Ex: Fechamento mensal, Revisão de contrato, Solicitação de compra',
      },
      {
        key: 'summary',
        label: 'O que foi concluído',
        placeholder: 'Descreva os documentos revisados ou etapas finalizadas...',
        multiline: true,
      },
      {
        key: 'pending',
        label: 'Pendências e prazos',
        placeholder: 'O que falta aprovar, enviar ou arquivar e até quando...',
        multiline: true,
      },
      {
        key: 'alerts',
        label: 'Observações importantes',
        placeholder: 'Ex: Dados sensíveis de cliente protegidos conforme LGPD...',
        multiline: true,
      },
    ],
    defaultChecklist: [
      'CPFs, CNPJs e contatos pessoais removidos ou mascarados',
      'Documentos e prazos conferidos antes do envio',
      'Pendências descritas de forma objetiva',
    ],
  },
  {
    id: 'operations',
    name: 'Operação / Estoque',
    description: 'Passagem de turno, ocorrências do dia e alertas para a próxima equipe.',
    fields: [
      {
        key: 'shift',
        label: 'Turno / Unidade',
        placeholder: 'Ex: Manhã, Tarde, Loja Centro, Galpão 02',
      },
      {
        key: 'summary',
        label: 'Atividades concluídas no turno',
        placeholder: 'Ex: Recebimento conferido, reposição finalizada, expedição liberada...',
        multiline: true,
      },
      {
        key: 'pending',
        label: 'O que ficou para o próximo turno',
        placeholder: 'Tarefas em aberto ou prioridades logo na abertura...',
        multiline: true,
      },
      {
        key: 'alerts',
        label: 'Alertas operacionais',
        placeholder: 'Ex: Falta de item crítico, equipamento com defeito...',
        multiline: true,
      },
    ],
    defaultChecklist: [
      'Conferência física/sistêmica registrada',
      'Pendências priorizadas para o próximo turno',
      'Alertas de segurança ou ruptura destacados',
    ],
  },
  {
    id: 'generic',
    name: 'Genérico',
    description: 'Modelo rápido e versátil para qualquer área ou entrega avulsa.',
    fields: [
      {
        key: 'title',
        label: 'Título da entrega',
        placeholder: 'Ex: Resumo semanal, Passagem de demanda...',
      },
      {
        key: 'summary',
        label: 'Concluído',
        placeholder: 'O que já foi resolvido...',
        multiline: true,
      },
      {
        key: 'pending',
        label: 'Em andamento / Próximo passo',
        placeholder: 'O que ainda precisa ser feito...',
        multiline: true,
      },
      {
        key: 'alerts',
        label: 'Bloqueios / Riscos',
        placeholder: 'Algum impedimento ou ponto de atenção...',
        multiline: true,
      },
    ],
    defaultChecklist: [
      'Dados sensíveis revisados antes da entrega',
      'Objetivo e próximo passo estão claros',
    ],
  },
];

export function getTemplateById(departmentId: DepartmentId): DepartmentTemplate {
  return (
    DEPARTMENT_TEMPLATES.find((template) => template.id === departmentId) ??
    DEPARTMENT_TEMPLATES[3]
  );
}