import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export const toDate = (value: string | Date | null | undefined): Date | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : parseISO(value);
  return isValid(d) ? d : null;
};

export const formatDate = (
  value: string | Date | null | undefined,
  fmt = 'MMM d, yyyy',
): string => {
  const d = toDate(value);
  return d ? format(d, fmt) : '—';
};

export const formatDateTime = (value: string | Date | null | undefined): string =>
  formatDate(value, 'MMM d, yyyy · h:mm a');

export const formatRelative = (
  value: string | Date | null | undefined,
): string => {
  const d = toDate(value);
  return d ? formatDistanceToNow(d, { addSuffix: true }) : '—';
};

export const initials = (name: string): string => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
