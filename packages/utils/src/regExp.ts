export const commonRegExp = {
  /**正确的url */
  url: /^(https?:\/\/)/,
  /** 图片链接 */
  imageUrl: /^https?:\/\/(.+\/)+.+(.(gif|png|jpg|jpeg|webp|svg|psd|bmp|tif))$/i,
  /** 协议+域名+端口 */
  webUrl: /(\w+:\/\/)([^/:]+)(:\d*)?/gi,
  /** 域名 */
  urlHost:
    /[a-zA-Z0-9][-a-zA-Z0-9]{0,62}(\.[a-zA-Z0-9][-a-zA-Z0-9]{0,62})+\.?/gi,
  /** 座机号和手机号 */
  landlineAndMobile: /^(((\d{3,4}-)?[0-9]{7,8})|(1(3|4|5|6|7|8|9)\d{9}))$/,
  /** 匹配Chrome字符串 */
  matchChrome: /Chrome/i,
  /** 4位验证码 */
  verificationCode: /^[0-9]{4}$/,
  /** isbn */
  isbn: /^\d{13}$/g,
  /** 商品编码：支持字母 数字 横杠- 下划线_ 加号+ */
  goodsCode: /^[0-9A-Za-z-_+]*$/,
  /** 匹配空格 */
  blankSpace: /^([^ ]+)$/,
  /** 多个单号：匹配数字、逗号、回车 */
  batchNumNos: /^[0-9\n,]*$/,
  /** 单号：匹配数字、逗号 */
  numNo: /^[0-9,]*$/,
  /** 匹配反斜杠 */
  backslash: /[\\]+/,
  /** 匹配正斜杠 */
  fontslash: /[//]+/,
  /** 匹配英文单引号 */
  enSingleQuotes: /[']+/,
  /** 匹配英文双引号 */
  enSingleQuotesDouble: /["]+/,
  /** 匹配反引号 ` */
  bluntNotes: /[`]+/,
  /** 匹配空白行 */
  blankLine: /^\s*[\r\n]/gm,
  /**
   * 用于split分隔符为英文逗号或者中文逗号都会分割
   * @description '你好，啊,Tom'.split(separatorComma) => ['你好','啊','Tom']
   */
  separatorComma: /[,，]/,
  /** 平台代码：支持字母 数字 横杠-*/
  platformCode: /^[0-9A-Za-z-]*$/,
};
