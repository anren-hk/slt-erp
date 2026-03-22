/** 手机号正则 */
export const mobileRegexp = /^1[0-9]{10}$/;

/**支持虚拟号的手机号 支持手机号输入11-4格式的虚拟号，例如15921451072-1201，-后面为分机号*/
export const mobileWithExtRegexp = /^1[0-9]\d{9}(-\d{4})?$/;

/** 身份证号(15位、18位数字)，最后一位是校验位，可能为数字或字符X正则 */
export const idCardRegexp = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;

/** 4位数 验证码正则 */
export const codeRegexp = /^[0-9]{4}$/;

/** 6位验证码正则 */
export const sixCodeRegexp = /^[0-9]{6}$/;

/** 密码正则，长度6-18位，支持数字、字母、符号 */
export const pwdRegexp = /^[\w.!#$%^&*]{6,18}$/;

/** 8-18位密码，需含大小字母、数字、符号中的3种如 'Xx123456', '.yy12345' */
export const passwordPattern =
  /^(?![a-zA-Z]+$)(?![A-Z0-9]+$)(?![A-Z`~!@#$%^&*()+\-_=|{}':;'",[\].<>/\\?]+$)(?![a-z0-9]+$)(?![a-z`~!@#$%^&*()+\-_=|{}':;'",[\].<>/\\?]+$)(?![0-9`~!@#$%^&*()+\-_=|{}':;'",[\].<>/\\?]+$)[a-zA-Z0-9`~!@#$%^&*()+\-_=|{}':;'",[\].<>/\\?]{8,18}$/;

/** 价格两位小数 */
export const twoDecimalPlaces =
  /^(([1-9][0-9]*)|(([0]\.\d{1,2}|[1-9][0-9]*\.\d{1,2})))$/; // 两位小数

/**
 * @deprecated 废弃请改为使用: twoDecimalPlaces
 */
export const priceRegexp = twoDecimalPlaces;

/**
 * @name 中图分类号
 * @description 拉丁字母与阿拉伯数字相结合的混合制标记符号，以拉丁字母标记基本大类
 * @example A:马克思主义、列宁主义、毛泽东思想、邓小平理论;B:哲学;B848.6:性格;
 * @see https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%9B%BD%E5%9B%BE%E4%B9%A6%E9%A6%86%E5%88%86%E7%B1%BB%E6%B3%95
 */
export const clcRegexp = /^[A-Z][A-Z0-9]([0-9a-zA-Z-./])*$/;

/** 0-1之间 包括0和1 两位小数 */
export const zeroToOneRegexp = /^(0(\.\d{1,2})?|1(\.0{1,2})?)$/;

/** 折扣系数 0.01-1之间两位小数 包括0.01和1 (1.00) */
export const discountFactorRegexp =
  /^(0\.(0[1-9]|[1-9][0-9]{0,1})|1(\.0{1,2})?)$/;

/** 非中文 */
export const isNotChineseCharacters = /^[^\u4e00-\u9fa5]+$/;

/**
 * 非中文
 * @deprecated 请使用新命名的正则 isNotChineseCharacters
 */
export const notIsCharacters = isNotChineseCharacters;

/**
 * @deprecated 废弃请改为使用: numberAndLetterNoSinogramRegexp
 * @description 商城单号由大小写数字和下划线_英文的阔折号-组成 这个正则不全面
 */
export const numberAndLetterRegexp = /^[0-9a-zA-Z]{1,50}$/;

/** @name 商城单号由大小写数字和下划线_英文的阔折号-组成 */
export const numberAndLetterNoSinogramRegexp = /^[0-9a-zA-Z_-]{1,50}$/;

/** 非纯数字 */
export const notIsNumberRegexp = /^.*[^\d].*$/;

/**
 * 拼多多域名暂不支持 去掉
 * 平台链接规则
 */
export const platformLinkingRules =
  /^((http|https):\/\/)+([\w\-.])+\.(tmall|taobao|jd|douyin).com/;

/**
 *  手机号、座机
 * @deprecated 这个正则遇到空字符串有问题，弃用 改为使用 callNumberRegexp
 */
export const phoneNumberRegexp = /^[0-9+-\\(\\)]*$/;

/**
 * 匹配手机号、座机
 */
export const callNumberRegexp = /^(^[0-9+-\\(\\)]+$)$/;

/** 匹配中文、英文（大小写）、数字, 不能包含特殊符号，包括空格和空字符串 */
export const noSymbolRegexp = /^[a-zA-Z0-9\u4e00-\u9fa5]+$/;

/** 中文、字母、数字、符号，且字符串长度不超过50 */
export const sltUserNameRegexp = /^[0-9a-zA-Z\u4e00-\u9fa5_-]{1,50}$/;

/**中文、字母、数字、所有符号，且字符串长度不超过50 */
export const sltUserCodeRegexp =
  /^[0-9a-zA-Z\u4e00-\u9fa5_\-!@#$%^&*()+=|\\{}[\]:;"'<>,.?/~`]{1,50}$/;

/** 中文、字母、数字，且字符串长度不超过50 */
export const userCodeRegexp = /^[\u4e00-\u9fa5a-zA-Z0-9]{1,50}$/;

/** 中英文不含符号 不能包含特殊符号，数字,包括空格和空字符串 */
export const noSignRegexp = /^[a-zA-Z\u4e00-\u9fa5]+$/;

/** 数字、大写 */
export const numberAndUpperCaseRegexp = /^[A-Z0-9]+$/;

/** 数字、大写、小写 */
export const numberUpperLowerCaseRegexp = /^[0-9A-Za-z]+$/;

/**
 * @deprecated 改为使用：checkEmailRegexp 这个邮箱正则有问题 比如 yunti.cuifo@gmail.com 这种邮箱是合法的
 * 邮箱
 */
export const emailRegexp = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(.[a-zA-Z0-9_-]+)+$/;

/** 注册公司名称 必须包含中文+不包含空格+长度2-110 */
export const logonCompanyNameRegexp = /^(?=.*[\u4e00-\u9fa5])[\S]{2,110}$/;

/**
 * @description 验证邮箱是否合法
 * 邮箱由用户名和域名两部分组成，中间用 @ 符号连接。
 * 用户名由字母、数字、下划线、点号组成，其中点号不能作为首字符或连续出现
 * 域名由字母、数字、下划线、点号组成，其中点号不能作为首字符或末字符，且域名后缀必须为 2 到 3 个字母。
 */
export const checkEmailRegexp =
  /^([a-zA-Z0-9]+[_|_|\\.]?)*[a-zA-Z0-9]+@([a-zA-Z0-9]+[_|_|\\.]?)*[a-zA-Z0-9]+\.[a-zA-Z]{2,3}$/;

/** 通用 IPv4地址 正则 */
export const ipV4AddressRegexp =
  /^((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})(\.((2(5[0-5]|[0-4]\d))|[0-1]?\d{1,2})){3}$/;

/** 统一信用代码（长度为13、15或18的字符串，只能包含字母（不区分大小写）和数字） */
export const creditCodeRegex =
  /^(?:[A-Za-z0-9]{13}|[A-Za-z0-9]{15}|[A-Za-z0-9]{18})$/;
