import { describe, expect, it } from '@jest/globals';
import { delCookie, getCookieValue } from '../../src/browser';

describe('cookies', () => {
  describe('test getCookieValue function', () => {
    it('should return null of the cookie with empty cookie', () => {
      document.cookie = '';
      expect(getCookieValue('foo')).toBeNull();
    });

    it('should return the value of the cookie with the given name', () => {
      document.cookie = 'foo=bar';
      expect(getCookieValue('foo')).toBe('bar');
    });

    it('should return null if the cookie with the given name does not exist', () => {
      expect(getCookieValue('nonexistent')).toBeNull();
    });

    it('should return the value of the cookie with leading spaces in the name', () => {
      document.cookie = '  foo=bar';
      expect(getCookieValue('foo')).toBe('bar');
    });

    it('should return the value of the cookie with trailing spaces in the name', () => {
      document.cookie = 'foo  =bar';
      expect(getCookieValue('foo')).toBe('bar');
    });
  });

  describe('tes delCookie function', () => {
    it('should delete the cookie with the given name', () => {
      document.cookie = 'foo=bar';
      delCookie('foo');
      expect(document.cookie).toBe('');
    });

    it('should not delete any cookies if the cookie with the given name does not exist', () => {
      document.cookie = 'foo=bar';
      delCookie('nonexistent');
      expect(document.cookie).toBe('foo=bar');
    });
  });
});
