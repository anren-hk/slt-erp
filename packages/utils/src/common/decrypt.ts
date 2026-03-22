import CryptoJS from 'crypto-js';

/**
 * AES 128 位加密
 * @param data 元数据
 * @param key 加密向量
 * @returns 加密之后的数据
 */
export const AESEncrypt = (data: string, key: string) => {
  const encrypted = CryptoJS.AES.encrypt(data, CryptoJS.enc.Latin1.parse(key), {
    iv: CryptoJS.enc.Latin1.parse(key),
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
};

/**
 * 加密登录密码
 * @param pwd
 * @returns 加密之后字符串
 */
export const encryptLoginPwd = (pwd: string) => {
  const suffix = 'ASMNGAWSAJIOQNNE';
  return AESEncrypt(pwd, suffix);
};

/**
 * 加密支付密码
 * @param pwd
 * @returns 加密之后字符串
 */
export const encryptPayPwd = (pwd: string) => {
  const suffix = 'K3J9XQW8R5TP2YLA';
  return AESEncrypt(pwd, suffix);
};

/**
 *  AES 128 位解密
 * @param data 需要解密的数据
 * @param key 解密的 key
 * @returns 解密后的值
 */
export const AESDecrypt = (data: string, key: string): string => {
  const decrypt = CryptoJS.AES.decrypt(data, CryptoJS.enc.Utf8.parse(key), {
    mode: CryptoJS.mode.ECB,
    padding: CryptoJS.pad.Pkcs7,
  });
  return CryptoJS.enc.Utf8.stringify(decrypt).toString();
};

/**
 * 解密密码方法
 * @param pwd
 * @returns 解密之后字符串
 */
export const decryptLoginPwd = (pwd: string) => {
  const suffix = 'ASMNGAWSAJIOQNNE';
  return AESDecrypt(pwd, suffix);
};

/**
 * AES ECB Pkcs7 解密
 * @param data 接口返回的加密数据
 * @param keyHex 密钥
 */
export const decryptAES_ECB = (data: string) => {
  // 把Base64编码的密文转换为CryptoJS的格式
  const ciphertext = CryptoJS.enc.Base64.parse(data);
  // 把16进制的密钥转换为CryptoJS的格式
  const key = CryptoJS.enc.Hex.parse('0677888e657ffadbbcf97bd37158d45f');

  try {
    // 进行解密操作
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext } as CryptoJS.lib.CipherParams,
      key,
      {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7, // CryptoJS使用Pkcs7Padding，它和Pkcs5Padding是一样的
      },
    );

    // 将解密后的字节转换为UTF-8格式的字符串
    return JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    console.error('解密过程中出现错误:', error);
    return null;
  }
};
