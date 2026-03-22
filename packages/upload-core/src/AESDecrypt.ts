import CryptoJS from 'crypto-js';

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
