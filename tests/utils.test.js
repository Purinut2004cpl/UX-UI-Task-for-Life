const Encryption = require('../util');

describe('Encryption Utility', () => {
  let encryption;

  beforeEach(() => {
    encryption = new Encryption();
  });

  test('should encrypt a string', () => {
    const text = 'Hello, World!';
    const encryptedText = encryption.encrypt(text);

    expect(typeof encryptedText).toBe('string');
    expect(encryptedText).not.toBe(text); // Ensure the text is encrypted
  });

  test('should throw an error if decryption fails', () => {
    const invalidEncryptedText = 'invalidtext';

    expect(() => {
      encryption.decrypt(invalidEncryptedText);
    }).toThrow();
  });
});