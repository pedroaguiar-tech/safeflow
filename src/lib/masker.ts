import type { MaskResult, MaskRule } from '@/types/safeflow';

const MASK_RULES: readonly MaskRule[] = [
  {
    id: 'api_key',
    label: 'Chave de API / Token',
    placeholderPrefix: 'TOKEN',
    regex: /\b(?:sk-[a-zA-Z0-9_-]{16,}|AIza[a-zA-Z0-9_-]{20,}|ghp_[a-zA-Z0-9]{20,}|Bearer\s+[a-zA-Z0-9._-]{16,})\b/g,
  },
  {
    id: 'password',
    label: 'Senha / Secret',
    placeholderPrefix: 'SECRET',
    regex: /\b(?:password|senha|secret|token)\s*[:=]\s*(?!\[[A-Z]+_\d+\])["']?[^\s"']{4,}["']?/gi,
  },
  {
    id: 'cnpj',
    label: 'CNPJ',
    placeholderPrefix: 'CNPJ',
    regex: /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b|\b\d{14}\b/g,
  },
  {
    id: 'cpf',
    label: 'CPF',
    placeholderPrefix: 'CPF',
    regex: /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b/g,
  },
  {
    id: 'email',
    label: 'E-mail',
    placeholderPrefix: 'EMAIL',
    regex: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
  },
  {
    id: 'phone',
    label: 'Telefone',
    placeholderPrefix: 'PHONE',
    regex: /(?:\+55\s?)?(?:\(?\d{2}\)?\s?)(?:9?\d{4}[-\s]?\d{4})\b/g,
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function maskSensitiveData(
  input: string,
  customTermsInput: string = ''
): MaskResult {
  let maskedText = input;
  const vault: Record<string, string> = {};
  const valueToPlaceholder: Record<string, string> = {};
  const counts: Record<string, number> = {};

  const registerReplacement = (prefix: string, label: string, match: string): string => {
    const normalized = match.trim();
    if (valueToPlaceholder[normalized]) {
      return valueToPlaceholder[normalized];
    }

    const nextIndex = (counts[label] ?? 0) + 1;
    counts[label] = nextIndex;

    const placeholder = `[${prefix}_${String(nextIndex).padStart(2, '0')}]`;
    vault[placeholder] = match;
    valueToPlaceholder[normalized] = placeholder;
    return placeholder;
  };

  // Custom terms first (higher priority than generic patterns)
  const customTerms = customTermsInput
    .split(/[\n,;]+/)
    .map((term) => term.trim())
    .filter((term) => term.length >= 2)
    .sort((a, b) => b.length - a.length);

  for (const term of customTerms) {
    const termRegex = new RegExp(escapeRegExp(term), 'gi');
    maskedText = maskedText.replace(termRegex, (match) =>
      registerReplacement('TERM', 'Termo customizado', match)
    );
  }

  // Built-in LGPD / security rules
  for (const rule of MASK_RULES) {
    maskedText = maskedText.replace(rule.regex, (match) =>
      registerReplacement(rule.placeholderPrefix, rule.label, match)
    );
  }

  const totalMasked = Object.keys(vault).length;

  return {
    maskedText,
    vault,
    counts,
    totalMasked,
  };
}

export function unmaskSensitiveData(
  maskedInput: string,
  vault: Record<string, string>
): string {
  let restoredText = maskedInput;

  for (const [placeholder, originalValue] of Object.entries(vault)) {
    const placeholderRegex = new RegExp(escapeRegExp(placeholder), 'g');
    restoredText = restoredText.replace(placeholderRegex, originalValue);
  }

  return restoredText;
}

export function generateProtocolCode(): string {
  const year = new Date().getFullYear();
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SF-${year}-${randomPart}`;
}