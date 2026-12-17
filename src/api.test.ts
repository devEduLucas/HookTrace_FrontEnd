import { describe, expect, it } from 'vitest';
import { decodeBase64, decodePayload } from './api';

describe('payload decoding', () => {
  it('preserves UTF-8 content from a Base64 payload', () => {
    const bytes = new TextEncoder().encode('Olá HookTrace');
    const encoded = btoa(Array.from(bytes, (value) => String.fromCharCode(value)).join(''));
    expect(new TextDecoder().decode(decodeBase64(encoded))).toBe('Olá HookTrace');
  });

  it('formats JSON payloads for inspection', () => {
    const encoded = btoa('{"event":"payment.succeeded","amount":149.9}');
    expect(decodePayload(encoded, 'application/json')).toBe(
      '{\n  "event": "payment.succeeded",\n  "amount": 149.9\n}',
    );
  });

  it('shows a hexadecimal preview for binary payloads', () => {
    const encoded = btoa(String.fromCharCode(0, 255, 16));
    expect(decodePayload(encoded, 'application/octet-stream')).toBe('Payload binário (3 bytes)\n00 ff 10');
  });

  it('returns a readable placeholder for an empty payload', () => {
    expect(decodePayload('', 'application/json')).toBe('(corpo vazio)');
  });
});
