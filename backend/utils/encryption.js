const CryptoJS = require('crypto-js');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'your-encryption-key-change-in-production';
const KEY_HASH = CryptoJS.SHA256(ENCRYPTION_KEY).toString();
const KEY = CryptoJS.enc.Hex.parse(KEY_HASH.substring(0, 32));
const IV_LENGTH = 16;

function generateIV() {
  return CryptoJS.lib.WordArray.random(IV_LENGTH).toString();
}

function encrypt(data) {
  const iv = generateIV();
  const ivHex = CryptoJS.enc.Hex.parse(iv);
  const jsonStr = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(jsonStr, KEY, {
    iv: ivHex,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  });
  return {
    iv,
    ciphertext: encrypted.toString()
  };
}

function decrypt(encryptedData) {
  try {
    const { iv, ciphertext } = encryptedData;
    const ivHex = CryptoJS.enc.Hex.parse(iv);
    const decrypted = CryptoJS.AES.decrypt(ciphertext, KEY, {
      iv: ivHex,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    const jsonStr = decrypted.toString(CryptoJS.enc.Utf8);
    if (!jsonStr) {
      return null;
    }
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
}

module.exports = {
  encrypt,
  decrypt,
  ENCRYPTION_KEY
};