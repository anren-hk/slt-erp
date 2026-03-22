import { describe, expect, test } from '@jest/globals';
import { validateUrl } from '../../src/url';

describe('URL校验', () => {
  test('URL构造函数', () => {
    /* 有效URL */
    [
      'https://github.com/geongeorge/i-hate-regex',
      'https://www.facebook.com/',
      'https://www.google.com/',
      'https://xkcd.com/2293/',
      'http://www.example.com/',
      "https://this-shouldn't.match@example.com",
      'https://管人痴.com/',
      // 会自动trim
      ' https://www.google.com/ ',
    ].forEach((url) => {
      expect(validateUrl(url)).toBeTruthy();
    });

    /* 无效URL */
    [
      'abcdef',
      'www.whatever.com',
      '',
      '\n',
      '\t',
      ' ',
      'https://www.goo gle.com/',
    ].forEach((url) => {
      expect(validateUrl(url)).toBeFalsy();
    });
  });
});
