import { describe, expect, it } from '@jest/globals';
import { isFirefox, isMac, isMobileDevice, isWechat } from '../../src/browser';

describe('isMobileDevice', () => {
  it('should return true for mobile devices', () => {
    const mobileUserAgents = [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
      'Mozilla/5.0 (Linux; Android 11; SM-G975U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.72 Mobile Safari/537.36',
      'Mozilla/5.0 (iPad; CPU OS 14_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/88.0.4324.104 Mobile/15E148 Safari/604.1',
    ];

    mobileUserAgents.forEach((userAgent) => {
      Object.defineProperty(window.navigator, 'userAgent', {
        value: userAgent,
        writable: true,
      });

      expect(isMobileDevice()).toBe(true);
    });
  });

  it('should return false for non-mobile devices', () => {
    const desktopUserAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.82 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/89.0.4389.82 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:87.0) Gecko/20100101 Firefox/87.0',
    ];

    desktopUserAgents.forEach((userAgent) => {
      Object.defineProperty(window.navigator, 'userAgent', {
        value: userAgent,
        writable: true,
      });

      expect(isMobileDevice()).toBe(false);
    });
  });

  it('should return true for unknown devices for undefined value of user agent', () => {
    Object.defineProperty(window.navigator, 'userAgent', {
      value: undefined,
      writable: true,
    });

    expect(isMobileDevice()).toBe(true);
  });
});

describe('isWechat', () => {
  it('should return true if user agent contains "MicroMessenger"', () => {
    const userAgent =
      'Mozilla/5.0 (Linux; Android 10; SM-G960U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/93.0.4577.63 Mobile Safari/537.36 MicroMessenger/8.0.12.2000(0x28000C3C)';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isWechat()).toBe(true);
  });

  it('should return false if user agent does not contain "MicroMessenger"', () => {
    const userAgent =
      'Mozilla/5.0 (Linux; Android 10; SM-G960U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/93.0.4577.63 Mobile Safari/537.36';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isWechat()).toBe(false);
  });
});

describe('isFirefox', () => {
  it('should return true if user agent contains "firefox"', () => {
    const userAgent =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isFirefox()).toBe(true);
  });

  it('should return false if user agent does not contain "firefox"', () => {
    const userAgent =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/93.0.4577.63 Safari/537.36';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isFirefox()).toBe(false);
  });
});

describe('isMac', () => {
  it('should return true if user agent contains "mac"', () => {
    const userAgent =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/78.0.3904.97 Safari/537.36';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isMac()).toBe(true);
  });

  it('should return false if user agent does not contain "mac"', () => {
    const userAgent =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/93.0.4577.63 Safari/537.36';
    Object.defineProperty(navigator, 'userAgent', { value: userAgent });
    expect(isMac()).toBe(false);
  });
});
