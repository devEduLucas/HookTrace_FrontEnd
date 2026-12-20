import { describe, expect, it } from 'vitest';
import { isEmail, scorePassword, utf8Bytes } from './password';

describe('scorePassword', () => {
  it('returns zero for an empty password', () => expect(scorePassword('')).toEqual({ score: 0, label: '' }));
  it('flags passwords shorter than 8 characters', () => expect(scorePassword('abc')).toEqual({ score: 1, label: 'Muito curta' }));
  it('rates a plain 8 character password as weak', () => expect(scorePassword('abcdefgh').label).toBe('Fraca'));
  it('rewards mixed case and digits', () => expect(scorePassword('Abcdefg1').label).toBe('Razoável'));
  it('rewards length', () => expect(scorePassword('Abcdefghijk1').label).toBe('Boa'));
  it('rewards symbols', () => expect(scorePassword('Abcdefghijk1!').label).toBe('Forte'));
});

describe('validators', () => {
  it('validates e-mail format', () => { expect(isEmail(' a@b.co ')).toBe(true); expect(isEmail('a@b')).toBe(false); });
  it('counts UTF-8 bytes', () => expect(utf8Bytes('ação')).toBe(6));
});
