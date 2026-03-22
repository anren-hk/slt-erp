/* eslint-disable @typescript-eslint/no-magic-numbers */
/* eslint-disable sonarjs/no-duplicate-string */
/* eslint-disable no-restricted-syntax */
import { describe, expect, test } from '@jest/globals';
import {
  callNumberRegexp,
  checkEmailRegexp,
  clcRegexp,
  codeRegexp,
  creditCodeRegex,
  discountFactorRegexp,
  idCardRegexp,
  logonCompanyNameRegexp,
  mobileRegexp,
  noSignRegexp,
  noSymbolRegexp,
  notIsCharacters,
  notIsNumberRegexp,
  numberAndLetterNoSinogramRegexp,
  numberAndUpperCaseRegexp,
  passwordPattern,
  platformLinkingRules,
  pwdRegexp,
  sixCodeRegexp,
  twoDecimalPlaces,
  zeroToOneRegexp,
} from '../src/regexp';

describe('手机号码匹配正则: mobileRegexp:', () => {
  test('正常的神秘富豪的号码：', () => {
    const phoneNumber = '14785318888';
    expect(phoneNumber).toMatch(mobileRegexp);
  });

  test('不满足手机号码长度的号码', () => {
    const phoneNumber = '110';
    expect(phoneNumber).not.toMatch(mobileRegexp);
  });

  test('第一位不是1开头的神秘号码', () => {
    const phoneNumber = '24785318888';
    expect(phoneNumber).not.toMatch(mobileRegexp);
  });

  test('传空字符串', () => {
    const phoneNumber = '';
    expect(phoneNumber).not.toMatch(mobileRegexp);
  });
});

describe('身份证号码匹配正则：idCardRegexp:', () => {
  test('当传入一个正常的神秘富豪的身份证号码：', () => {
    const idCardNumber = '522424200002278888';
    expect(idCardNumber).toMatch(idCardRegexp);
  });

  test('当传入另一个身份证尾部特殊的神秘富豪的身份证号码（尾部有 X ）：', () => {
    const idCardNumber = '52242420000227888X';
    expect(idCardNumber).toMatch(idCardRegexp);
  });

  test('不满足18位数字的其他神秘号码', () => {
    const idCardNumber = '94888';
    expect(idCardNumber).not.toMatch(idCardRegexp);
  });

  test('传空字符串', () => {
    const phoneNumber = '';
    expect(phoneNumber).not.toMatch(idCardRegexp);
  });
});

describe('4位验证码校验： codeRegexp：', () => {
  test('当传入符合验证码格式的验证码时', () => {
    const code = '8888'; // 4位数字
    expect(code).toMatch(codeRegexp);
  });

  test('当传入不符合验证码格式的验证码时', () => {
    const code = '666'; // 不满足位数要求
    expect(code).not.toMatch(codeRegexp);
  });

  test('传空字符串', () => {
    const code = '';
    expect(code).not.toMatch(codeRegexp);
  });

  test('传入英文字母', () => {
    expect('helo').not.toMatch(codeRegexp);
  });
});

describe('6位验证码校验： codeRegexp：', () => {
  test('当传入符合验证码格式的字符串时', () => {
    const code = '888888'; // 4位数字
    expect(code).toMatch(sixCodeRegexp);
  });

  test('当传入不符合验证码格式的字符串时', () => {
    const code = '666'; // 不满足位数要求
    expect(code).not.toMatch(sixCodeRegexp);
  });

  test('传空字符串', () => {
    const code = '';
    expect(code).not.toMatch(sixCodeRegexp);
  });

  test('传入英文字母', () => {
    expect('hello0').not.toMatch(sixCodeRegexp);
  });
});

describe('验证密码正则，pwdRegexp：', () => {
  test('包含字母、数字和特殊字符，长度在 6 到 18 之间', () => {
    const password = 'Abc123!.#';
    expect(password).toMatch(pwdRegexp);
  });

  test('纯数字密码', () => {
    const password = '1234567';
    expect(password).toMatch(pwdRegexp);
  });

  test('纯字母密码', () => {
    const password = 'helloWorld';
    expect(password).toMatch(pwdRegexp);
  });

  test('不满足最小长度要求', () => {
    const password = 'abc';
    expect(password).not.toMatch(pwdRegexp);
  });

  test('包含非法字符的密码', () => {
    const password = '<a>xss</a>';
    expect(password).not.toMatch(pwdRegexp);
  });

  test('当传入空字符串时', () => {
    const password = '';
    expect(password).not.toMatch(pwdRegexp);
  });
});

describe('8-18位密码，需含大小字母、数字、符号中的3种,passwordPattern:', () => {
  test('包含至少一个大写字母、小写字母、数字和特殊字符，长度在 8 到 18 之间', () => {
    const password = 'Abc123!@#';
    expect(password).toEqual(expect.stringMatching(passwordPattern));
  });

  test('不满足最小长度要求', () => {
    const password = 'abc';
    expect(password).not.toEqual(expect.stringMatching(passwordPattern));
  });

  test('纯数字密码', () => {
    const password = '123456789';
    expect(password).not.toEqual(expect.stringMatching(passwordPattern));
  });

  test('纯字母密码', () => {
    const password = 'helloWorld';
    expect(password).not.toEqual(expect.stringMatching(passwordPattern));
  });

  test('当传入空字符串时，应返回 false', () => {
    const password = '';
    expect(password).not.toEqual(expect.stringMatching(passwordPattern));
  });
});

describe('价格必须是两位小数，价格两位小数: twoDecimalPlaces:', () => {
  test('衬衫的价格是9磅15便士', () => {
    const price = '9.15'; //
    expect(price).toEqual(expect.stringMatching(twoDecimalPlaces));
  });

  test('当传入不满足价格格式要求的字符串时，应返回 false', () => {
    const price = '1.234'; // 小数点后超过两位
    expect(price).not.toEqual(expect.stringMatching(twoDecimalPlaces));
  });

  test('传入乱七八糟的字符串', () => {
    const price = 'hello';
    expect(price).not.toEqual(expect.stringMatching(twoDecimalPlaces));
  });

  test('传入空字符串', () => {
    const price = '';
    expect(price).not.toEqual(expect.stringMatching(twoDecimalPlaces));
  });
});

describe('中图分类号-clcRegexp:', () => {
  test('合法的中图分类号：列宁著作的学习和研究 选集、文集', () => {
    const clc = 'A821.1';
    expect(clc).toEqual(expect.stringMatching(clcRegexp));
  });

  test('合法的中图分类号：马克思 生平事迹、回忆录', () => {
    const clc = 'A712';
    expect(clc).toEqual(expect.stringMatching(clcRegexp));
  });

  test('不合法的分类号：首字母未大写', () => {
    const clc = 'a712';
    expect(clc).not.toEqual(expect.stringMatching(clcRegexp));
  });

  test('随便输入的数字', () => {
    const clc = '1233123';
    expect(clc).not.toEqual(expect.stringMatching(clcRegexp));
  });

  test('当传入空字符串时', () => {
    const clc = '';
    expect(clc).not.toEqual(expect.stringMatching(clcRegexp));
  });
});

describe('0-1之间 包括0和1 包含两位小数, zeroToOneRegexp:', () => {
  test('满足格式要求的字符串 0.12', () => {
    const number = '0.12';
    expect(number).toEqual(expect.stringMatching(zeroToOneRegexp));
  });

  test('大于1的值', () => {
    const number = '1.23';
    expect(number).not.toEqual(expect.stringMatching(zeroToOneRegexp));
  });

  test('小于0的值', () => {
    const number = '-1.23';
    expect(number).not.toEqual(expect.stringMatching(zeroToOneRegexp));
  });

  test('当传入空字符串时 ', () => {
    const number = '';
    expect(number).not.toEqual(expect.stringMatching(zeroToOneRegexp));
  });

  test('乱输入的字符串 ', () => {
    const number = 'hello';
    expect(number).not.toEqual(expect.stringMatching(zeroToOneRegexp));
  });
});

describe('折扣系数 0.01-1之间两位小数 包括0.01和1 (1.00): discountFactorRegexp', () => {
  test('99折', () => {
    const factor = '0.99';
    expect(factor).toEqual(expect.stringMatching(discountFactorRegexp));
  });

  test('大于1的值', () => {
    const factor = '1.001';
    expect(factor).not.toEqual(expect.stringMatching(discountFactorRegexp));
  });

  test('为0 不能白送', () => {
    const factor = '0';
    expect(factor).not.toEqual(expect.stringMatching(discountFactorRegexp));
  });

  test('当传入空字符串时', () => {
    const factor = '';
    expect(factor).not.toEqual(expect.stringMatching(discountFactorRegexp));
  });

  test('乱输入的字符串 ', () => {
    const number = 'hello';
    expect(number).not.toEqual(expect.stringMatching(discountFactorRegexp));
  });
});

describe('非中文, notIsCharacters', () => {
  test('只包含非中文字符的字符串', () => {
    const text = 'abc123!@#';
    expect(text).toEqual(expect.stringMatching(notIsCharacters));
  });

  test('包含中文字符的字符串', () => {
    const text = 'Hello 你好';
    expect(text).not.toEqual(expect.stringMatching(notIsCharacters));
  });

  test('当传入空字符串时', () => {
    const text = '';
    expect(text).not.toEqual(expect.stringMatching(notIsCharacters));
  });
});

describe('商城单号由大小写数字和下划线_英文的阔折号-组成, numberAndLetterNoSinogramRegexp:', () => {
  test('一个真实的商城单号', () => {
    const text = 'JD220230518-160100';
    expect(text).toEqual(
      expect.stringMatching(numberAndLetterNoSinogramRegexp),
    );
  });

  test('有非法字符', () => {
    const text = 'Abc123@XYZ';
    expect(text).not.toEqual(
      expect.stringMatching(numberAndLetterNoSinogramRegexp),
    );
  });

  test('长度超过50位', () => {
    // eslint-disable-next-line @typescript-eslint/no-magic-numbers
    const text = 'JD220230518-160101'.repeat(6);
    expect(text).not.toEqual(
      expect.stringMatching(numberAndLetterNoSinogramRegexp),
    );
  });

  test('中文商城单号？', () => {
    const text = '中文商城单号';
    expect(text).not.toEqual(
      expect.stringMatching(numberAndLetterNoSinogramRegexp),
    );
  });

  test('当传入空字符串', () => {
    const text = '';
    expect(text).not.toEqual(
      expect.stringMatching(numberAndLetterNoSinogramRegexp),
    );
  });
});

describe('非纯数字 notIsNumberRegexp', () => {
  test('不包含数字的字符串', () => {
    const text = 'abcXYZ';
    expect(text).toEqual(expect.stringMatching(notIsNumberRegexp));
  });

  test('包含数字的字符串', () => {
    const text = 'abc123XYZ';
    expect(text).toEqual(expect.stringMatching(notIsNumberRegexp));
  });

  test('数字', () => {
    const text = '123';
    expect(String(text)).not.toEqual(expect.stringMatching(notIsNumberRegexp));
  });

  test('当传入空字符串时', () => {
    const text = '';
    expect(text).not.toEqual(expect.stringMatching(notIsNumberRegexp));
  });
});

describe('平台链接规则(包含淘宝、京东等), platformLinkingRules', () => {
  test('京东的链接', () => {
    const link = 'https://www.jd.com/';
    expect(link).toEqual(expect.stringMatching(platformLinkingRules));
  });

  test('不被包含的链接', () => {
    const link = 'https://www.google.com/'; // 不符合规则的链接
    expect(link).not.toEqual(expect.stringMatching(platformLinkingRules));
  });

  test('当传入空字符串时', () => {
    const link = '';
    expect(link).not.toEqual(expect.stringMatching(platformLinkingRules));
  });
});

describe('手机号、座机 ,callNumberRegexp: ', () => {
  test('正常手机号', () => {
    const phoneNumber = '14785318888';
    expect(phoneNumber).toEqual(expect.stringMatching(callNumberRegexp));
  });

  test('成都高新区桂溪街道劳动保障大厅的座机 85217912', () => {
    const phoneNumber = '85217912';
    expect(phoneNumber).toEqual(expect.stringMatching(callNumberRegexp));
  });

  test('带区号的 成都高新区桂溪街道劳动保障大厅的座机 028-85217912', () => {
    const phoneNumber = '028-85217912';
    expect(phoneNumber).toEqual(expect.stringMatching(callNumberRegexp));
  });

  test('当传入空字符串时', () => {
    const phoneNumber = '';
    expect(phoneNumber).not.toEqual(expect.stringMatching(callNumberRegexp));
  });

  test('随便输入的', () => {
    const phoneNumber = 'abc123';
    expect(phoneNumber).not.toEqual(expect.stringMatching(callNumberRegexp));
  });
});

describe('没有符号的字符串 匹配中文、英文（大小写）、数字, noSymbolRegexp', () => {
  test('不包含特殊字符的字符串', () => {
    const str = 'abc123汉字';
    expect(str).toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('全是汉字', () => {
    const str = '伟大的中国共产党万岁';
    expect(str).toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('全是字母', () => {
    const str = 'helloWorld';
    expect(str).toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('全是数字', () => {
    const str = '123467890';
    expect(str).toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('有空格符号的文案', () => {
    const str = 'hello 伟大的中国共产党万岁 111';
    expect(str).not.toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('当传入空字符串时，应返回 true', () => {
    const str = '';
    expect(str).not.toEqual(expect.stringMatching(noSymbolRegexp));
  });

  test('包含特殊字符的字符串', () => {
    const str = 'abc@123';
    expect(str).not.toEqual(expect.stringMatching(noSymbolRegexp));
  });
});

describe('中英文不含符号, noSignRegexp ', () => {
  test('不包含特殊字符和数字的字符串', () => {
    const str = 'abc汉字';
    expect(str).toEqual(expect.stringMatching(noSignRegexp));
  });

  test('包含数字的字符串', () => {
    const str = '123abc汉字';
    expect(str).not.toEqual(expect.stringMatching(noSignRegexp));
  });

  test('全是汉字', () => {
    const str = '伟大的中国共产党万岁';
    expect(str).toEqual(expect.stringMatching(noSignRegexp));
  });

  test('全是字母', () => {
    const str = 'helloWorld';
    expect(str).toEqual(expect.stringMatching(noSignRegexp));
  });

  test('全是数字', () => {
    const str = '123467890';
    expect(str).not.toEqual(expect.stringMatching(noSignRegexp));
  });

  test('有空格符号的文案', () => {
    const str = 'hello 伟大的中国共产党万岁 111';
    expect(str).not.toEqual(expect.stringMatching(noSignRegexp));
  });

  test('当传入空字符串时，应返回 true', () => {
    const str = '';
    expect(str).not.toEqual(expect.stringMatching(noSignRegexp));
  });

  test('包含特殊字符的字符串', () => {
    const str = 'abc@123';
    expect(str).not.toEqual(expect.stringMatching(noSignRegexp));
  });
});

describe('只包含数字和大写字母 ,numberAndUpperCaseRegexp', () => {
  test('字符串只包含大写字母和数字', () => {
    const validStrings = ['ABC123', '123456', 'XYZ789'];
    validStrings.forEach((str) => {
      expect(str).toMatch(numberAndUpperCaseRegexp);
    });
  });

  test('字符串包含非大写字母或非数字字符', () => {
    const invalidStrings = ['abc123', 'ABc123', '123abc', '!@#$%', ''];
    invalidStrings.forEach((str) => {
      expect(str).not.toMatch(numberAndUpperCaseRegexp);
    });
  });
});

describe('邮箱的正则校验，checkEmailRegexp', () => {
  test('有效的邮箱地址', () => {
    const validEmails = [
      '1377815529@qq.com',
      'thisiscuifo@163.com',
      'yunti.cuifo@gamil.com',
    ];
    validEmails.forEach((email) => {
      expect(email).toMatch(checkEmailRegexp);
    });
  });

  test('无效的邮箱地址', () => {
    const invalidEmails = [
      'test@example',
      'john.doe@com',
      'info@domain',
      'abc@123',
    ];
    invalidEmails.forEach((email) => {
      expect(email).not.toMatch(checkEmailRegexp);
    });
  });
});

describe('注册公司名称 必须包含中文+不包含空格+长度2-110, logonCompanyNameRegexp', () => {
  test('有效的登录公司名称', () => {
    const validCompanyNames = ['云梯科技', '百度', '阿里云', 'cuifo贸易'];
    validCompanyNames.forEach((name) => {
      expect(name).toMatch(logonCompanyNameRegexp);
    });
  });

  test('无效的登录公司名称', () => {
    const invalidCompanyNames = [
      'h',
      'Company',
      '1234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890',
      '我不是传销'.repeat(100),
      '',
    ];
    invalidCompanyNames.forEach((name) => {
      expect(name).not.toMatch(logonCompanyNameRegexp);
    });
  });
});

describe('统一信用代码，creditCodeRegex', () => {
  // 正确的测试用例
  test('有效的统一信用代码', () => {
    const testCodes = [
      'A1B2C3D4E5F67',
      '12345ABCDE12345',
      '1A2B3C4D5E6F7G8H99',
    ];
    testCodes.forEach((code) => {
      expect(code).toMatch(creditCodeRegex);
    });
  });

  test('无效的统一信用代码', () => {
    const len10 = '1A2B3C4D5E'; // 长度为10
    const len16 = '1A2B3C4D5E6F7G88'; // 长度为16
    const specialCharacters = 'A@2B3C4D5E6F7G'; // 包含特殊字符@
    const lettersOnly = 'ABCDEFGHIJKLM'; // 只有字母，长度为13
    const numbersOnly = '1234567890123'; // 只有数字，长度为13
    expect(creditCodeRegex.test(len10)).toBeFalsy();
    expect(creditCodeRegex.test(len16)).toBeFalsy();
    expect(creditCodeRegex.test(specialCharacters)).toBeFalsy();
    expect(creditCodeRegex.test(lettersOnly)).toBeTruthy();
    expect(creditCodeRegex.test(numbersOnly)).toBeTruthy();
  });
});
