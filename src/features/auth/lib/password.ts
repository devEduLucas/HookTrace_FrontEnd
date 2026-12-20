export type Strength = { score: 0 | 1 | 2 | 3 | 4; label: string };

export const utf8Bytes = (value: string) => new TextEncoder().encode(value).length;
export const isEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export function scorePassword(value: string): Strength {
  if (!value) return { score: 0, label: '' };
  if (value.length < 8) return { score: 1, label: 'Muito curta' };
  let score = 1;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  const labels = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'] as const;
  return { score: score as 1 | 2 | 3 | 4, label: labels[score] };
}
