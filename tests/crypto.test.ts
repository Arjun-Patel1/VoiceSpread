import { describe, it, expect } from 'vitest';
import { encryptToken, decryptToken } from '@/lib/crypto';

describe('Enterprise Crypto - AES-256-GCM', () => {
  it('should encrypt and decrypt tokens reversibly without corruption', () => {
    const originalToken = 'AQEDAT_example_linkedin_oauth2_access_token_1234567890';
    const encrypted = encryptToken(originalToken);

    expect(encrypted).toBeDefined();
    expect(encrypted).not.toEqual(originalToken);
    expect(typeof encrypted).toBe('string');

    const decrypted = decryptToken(encrypted);
    expect(decrypted).toBe(originalToken);
  });

  it('should generate distinct ciphertexts for identical tokens (fresh IV)', () => {
    const token = 'AQEDAT_same_token_123';
    const encrypted1 = encryptToken(token);
    const encrypted2 = encryptToken(token);

    expect(encrypted1).not.toEqual(encrypted2);
    expect(decryptToken(encrypted1)).toBe(token);
    expect(decryptToken(encrypted2)).toBe(token);
  });

  it('should safely handle empty strings', () => {
    expect(encryptToken('')).toBe('');
    expect(decryptToken('')).toBe('');
  });
});
