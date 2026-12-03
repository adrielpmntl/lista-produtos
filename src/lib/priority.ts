import type { Priority, PriorityFilter } from '../types/product';

export const PRIORITIES: Array<{ value: Priority; label: string; level: number }> = [
  { value: 'low', label: 'Baixa', level: 1 },
  { value: 'medium', label: 'Média', level: 2 },
  { value: 'high', label: 'Alta', level: 3 },
];

export const PRIORITY_FILTERS: Array<{ value: PriorityFilter; label: string; level: number }> = [
  { value: 'high', label: 'Alta', level: 3 },
  { value: 'medium', label: 'Média', level: 2 },
  { value: 'low', label: 'Baixa', level: 1 },
  { value: 'none', label: 'Sem prioridade', level: 0 },
];

export function priorityLevel(priority: Priority | null): number {
  return PRIORITIES.find((item) => item.value === priority)?.level ?? 0;
}

export function priorityLabel(priority: Priority): string {
  return PRIORITIES.find((item) => item.value === priority)?.label ?? '';
}

export function normalizePriority(value: unknown): Priority | null {
  return PRIORITIES.some((item) => item.value === value) ? (value as Priority) : null;
}
