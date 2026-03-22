/* eslint-disable sonarjs/no-duplicate-string */
import { describe, expect, it } from '@jest/globals';

import { getDownloadableUrl } from './getDownloadableUrl';

describe('getDownloadableUrl 测试', () => {
  // Should return the correct URL with appended query when given a valid URL and searchParams object
  it('should return the correct URL with appended query when given a valid URL and searchParams object', () => {
    const url = 'https://www.example.com';
    const searchParams = { a: 1, b: 2 };
    const expectedUrl = 'https://www.example.com?a=1&b=2';
    const expectedUrl1 = 'https://www.example.com/?a=1&b=2';

    const result = getDownloadableUrl(url, searchParams);

    expect([expectedUrl, expectedUrl1]).toContain(result);
  });

  // Should handle URLs with existing query parameters and append new ones correctly
  it('should handle URLs with existing query parameters and append new ones correctly', () => {
    const url = 'https://www.example.com?a=1';
    const searchParams = { b: 2 };
    const expectedUrl = 'https://www.example.com?a=1&b=2';
    const expectedUrl1 = 'https://www.example.com/?a=1&b=2';

    const result = getDownloadableUrl(url, searchParams);

    expect([expectedUrl, expectedUrl1]).toContain(result);
  });

  // Should handle searchParams with same key as existing query parameter and overwrite the value
  it('should handle searchParams with same key as existing query parameter and overwrite the value', () => {
    const url = 'https://www.example.com?a=1';
    const searchParams = { a: 2 };
    const expectedUrl = 'https://www.example.com?a=2';
    const expectedUrl1 = 'https://www.example.com/?a=2';

    const result = getDownloadableUrl(url, searchParams);

    expect([expectedUrl, expectedUrl1]).toContain(result);
  });

  // Should return empty string when given an invalid URL
  it('should return empty string when given an invalid URL', () => {
    const url = 'invalid-url';
    const searchParams = { a: 1, b: 2 };

    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(undefined);
  });

  // Should return the original URL when searchParams object is empty
  it('should return the original URL when searchParams object is empty', () => {
    const url = 'https://www.example.com';
    const url1 = 'https://www.example.com/';
    const searchParams = {};

    const result = getDownloadableUrl(url, searchParams);

    expect([url, url1]).toContain(result);
  });

  it('should return the original URL when searchParams object has only undefined values', () => {
    const url = 'https://www.example.com';
    const url1 = 'https://www.example.com/';
    const searchParams = { a: undefined, b: undefined };

    const result = getDownloadableUrl(url, searchParams);

    expect([url, url1]).toContain(result);
  });

  it('当 searchParams 中有 filename 并且 filename 中有英文逗号，则需要对 url 的 search 部分进行转译', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { download: 'true', filename: 'test,123' };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(
      'https://www.example.com/123.mp3?download=true&filename=test%2C123.mp3',
    );
  });

  it('当 searchParams 中有 filename 并且 filename 中没有英文逗号时，则不需要对 url 的 search 部分进行转译', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { download: 'true', filename: '呵呵哒 123' };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(
      'https://www.example.com/123.mp3?download=true&filename=呵呵哒 123.mp3',
    );
  });

  it('当 url 上有资源的后缀名，而 searchParams 中 filename 没有后缀时，需要添加后缀', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { download: 'true', filename: 'test123' };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(
      'https://www.example.com/123.mp3?download=true&filename=test123.mp3',
    );
  });

  it('当 url 上有资源的后缀名，而 searchParams 中 filename 也有后缀时，则需要以资源的后缀名为准', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { download: 'true', filename: 'test123.mp4' };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(
      'https://www.example.com/123.mp3?download=true&filename=test123.mp3',
    );
  });

  it('当 searchParams 上有 filename，但是 filename 的值为 undefined 时，则过滤掉 filename', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { download: 'true', filename: undefined };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe('https://www.example.com/123.mp3?download=true');
  });

  it('当 searchParams 上有 filename，但是没有 download 时则手动设置一下', () => {
    const url = 'https://www.example.com/123.mp3';
    const searchParams = { filename: 456 };
    const result = getDownloadableUrl(url, searchParams);

    expect(result).toBe(
      'https://www.example.com/123.mp3?filename=456.mp3&download=true',
    );
  });
});
