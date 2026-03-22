/* eslint-disable sonarjs/no-duplicate-string */
import { describe, expect, test } from '@jest/globals';
import { appendQuery } from './appendQuery';

describe('url 上拼接 query 测试: appendQuery', () => {
  test('url 上没有 query', () => {
    expect(
      appendQuery('https://www.baidu.com', {
        t: 123,
      }),
    ).toBe('https://www.baidu.com/?t=123');
  });

  test('url 上有 query，在 url上有追加的 query 没有同名的 key', () => {
    expect(
      appendQuery('https://www.baidu.com?t=123', {
        t1: 123,
      }),
    ).toBe('https://www.baidu.com/?t=123&t1=123');
  });

  test('url 上有 query，在 url上有追加的 query 中同名的 key', () => {
    expect(
      appendQuery('https://www.baidu.com?t=123', {
        t: 123,
      }),
    ).toBe('https://www.baidu.com/?t=123');
  });

  test('url 上没有 query, 追加的 query 中 value 只有 undefined', () => {
    expect(
      appendQuery('https://www.baidu.com', {
        t: undefined,
      }),
    ).toBe('https://www.baidu.com/');
  });

  test('url 上没有 query, 追加的 query 中 value 有 undefined', () => {
    expect(
      appendQuery('https://www.baidu.com', {
        t: undefined,
        a: 123,
      }),
    ).toBe('https://www.baidu.com/?a=123');
  });

  test('url 上没有 query, 追加的 query 中 value 有 string', () => {
    expect(
      appendQuery('https://www.baidu.com', {
        a: '123',
      }),
    ).toBe('https://www.baidu.com/?a=123');
  });
});
