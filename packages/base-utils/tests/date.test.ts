import { describe, expect, it } from '@jest/globals';
import { adjustTimeMinutes, formatDateAndTime } from '../src/date';

describe('formatDateAndTime 函数', () => {
  it('应该正确格式化默认时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp)).toBe('2023-03-02 18:17:24');
  });

  it('应该正确格式化 YMDHms 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'YMDHms')).toBe('2023-03-02 18:17:24');
  });

  it('应该正确格式化 YMDStart 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'YMDStart')).toBe(
      '2023-03-02 00:00:00',
    );
  });

  it('应该正确格式化 YMDEnd 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'YMDEnd')).toBe('2023-03-02 23:59:59');
  });

  it('应该正确格式化 YMDHm 时间并使用自定义间隔符号', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'YMDHm', '.')).toBe('2023.03.02 18:17');
  });

  it('应该正确格式化 YMD 时间并使用自定义间隔符号', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'YMD', '/')).toBe('2023/03/02');
  });

  it('应该正确格式化 MD 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'MD')).toBe('03-02');
  });

  it('应该正确格式化 Hms 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'Hms')).toBe('18:17:24');
  });

  it('应该正确格式化 Hm 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, 'Hm')).toBe('18:17');
  });

  it('应该正确格式化 年月日 时间', () => {
    const timestamp = 1677752244616;
    expect(formatDateAndTime(timestamp, '年月日')).toBe('2023年03月02日');
  });
});

describe('adjustTimeMinutes 函数', () => {
  it('应该将时间后移 1 分钟', () => {
    const timestamp = 1678334400000; // 2023/03/09 12:00:00
    expect(adjustTimeMinutes(timestamp, 'plus')).toBe('2023-03-09 12:01:00');
  });

  it('应该将时间前移 1 分钟', () => {
    const timestamp = 1678334400000; // 2023/03/09 12:00:00
    expect(adjustTimeMinutes(timestamp, 'minus')).toBe('2023-03-09 11:59:00');
  });

  it('应该处理字符串类型的时间并后移 1 分钟', () => {
    const dateString = '2023-03-09 12:00:00';
    expect(adjustTimeMinutes(dateString, 'plus')).toBe('2023-03-09 12:01:00');
  });

  it('应该处理字符串类型的时间并前移 1 分钟', () => {
    const dateString = '2023-03-09 12:00:00';
    expect(adjustTimeMinutes(dateString, 'minus')).toBe('2023-03-09 11:59:00');
  });

  it('应该处理不完整日期字符串并返回空字符串', () => {
    const incompleteDateString = '12:00:00';
    expect(adjustTimeMinutes(incompleteDateString, 'plus')).toBe('');
  });

  it('应该处理无效日期字符串并返回空字符串', () => {
    const invalidDateString = 'test';
    expect(adjustTimeMinutes(invalidDateString, 'plus')).toBe('');
  });

  it('应该处理无效日期对象并返回空字符串', () => {
    const invalidDate = new Date('invalid date');
    expect(adjustTimeMinutes(invalidDate, 'plus')).toBe('');
  });
});
