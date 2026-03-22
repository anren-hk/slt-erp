import CryptoJS from 'crypto-js';

export const AESEncryptKey = 'C8E80F40E9B5445A';

/**
 * AES 128 位加密
 * @param data 元数据
 * @param iv 加密向量
 * @returns 加密之后的数据
 */
export const AESEncrypt = (data: string, iv?: string): string => {
  const encrypted = CryptoJS.AES.encrypt(
    data,
    CryptoJS.enc.Latin1.parse(iv ?? AESEncryptKey),
    {
      iv: CryptoJS.enc.Latin1.parse(iv ?? AESEncryptKey),
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    },
  );
  return encrypted.toString() as string;
};

/**
 *
 * @param data 需要解密的数据
 * @param key 解密的 key
 * @returns 解密后的值
 */
export const AESDecrypt = (data: string, key: string): string => {
  const decrypt = CryptoJS.AES.decrypt(data, CryptoJS.enc.Utf8.parse(key), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return CryptoJS.enc.Utf8.stringify(decrypt).toString() as string;
};
