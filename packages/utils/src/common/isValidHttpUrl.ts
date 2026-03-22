/**
 * 检查一个字符串是否是一个有效的 HTTP URL
 * @param string - 待检查字符串
 * @returns boolean
 * @example
 * isValidHttpUrl('https://www.baidu.com/'); // true
 * isValidHttpUrl('mailto://mail@baidu.com'); // false
 * isValidHttpUrl('baidu'); // false
 */
export function isValidHttpUrl(string: string) {
  try {
    const newUrl = new URL(string);
    return ['http:', 'https:'].includes(newUrl.protocol);
  } catch (err) {
    return false;
  }
}

/**
 * 判断是否为base64字符串
 * @param str base64字符串
 */
export const isValidBase64String = (str: string) => {
  return /^data:image\/[a-z]+;base64,/.test(str);
};
