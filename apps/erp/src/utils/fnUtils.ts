import { isNil } from 'lodash-es';
import { retainNumberFourDecimal } from '@slt/base-utils';

//绝对长度
const baseValueMm = 25.4;

export const getDpi = () => {
  const el = document.createElement('div');
  el.style.cssText =
    'width:1in;height:1in;position:absolute;left:0px;top:0px;z-index:99;visibility:hidden';
  document.body.appendChild(el);
  const result = el.offsetHeight;
  document.body.removeChild(el);
  return result;
};

/**px转mm */
export const onPxToMm = (value?: number | null) => {
  if (isNil(value)) {
    return 0;
  }

  const result = retainNumberFourDecimal((value / getDpi()) * baseValueMm);
  return result;
};

/**mm转px */
export const onMmToPx = (value?: number | null) => {
  if (isNil(value)) {
    return 0;
  }

  const result = retainNumberFourDecimal((value / baseValueMm) * getDpi());
  return result;
};
