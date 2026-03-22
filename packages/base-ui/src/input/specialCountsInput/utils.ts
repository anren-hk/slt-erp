export const getSpecialCounts = (value?: string) => {
  if (!value) {
    return 0;
  }

  // 匹配ASCII字符(1个字符)、双字节字符(2个字符)、四字节字符(4个字符)
  // eslint-disable-next-line no-control-regex
  const ascii = (value.match(/[\u0000-\u00ff]/g) || []).length;
  const double = (value.match(/[\u0100-\uffff]/g) || []).length * 2;
  const quadruple = (value.match(/[\u{10000}-\u{10ffff}]/gu) || []).length * 4;
  return ascii + double + quadruple;
};

export const interceptExceedFormatter = (value: string, max: number) => {
  let str = '';
  let count = 0;

  Array.from(value).forEach((item) => {
    count += getSpecialCounts(item);
    if (count > max) {
      return;
    }

    str += item;
  });

  return str;
};

// 按字数截取
export const interceptByCharacterCount = (value: string, max: number) => {
  if (max <= 0) {
    return '';
  }

  const chars = Array.from(value);
  if (chars.length <= max) {
    return value;
  }

  return chars.slice(0, max).join('');
};
