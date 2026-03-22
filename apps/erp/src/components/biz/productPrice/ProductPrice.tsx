import { Flex } from '@slt/base-ui';
import { symbols } from '@slt/base-utils';
import {
  NO_GLOBAL_COST_AUTH_TEXT,
  PLACEHOLDER,
  clearSuffixZero,
} from '@slt/utils';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';

type Props = {
  price: string | undefined;
  maxPrice?: string;
  clearZero?: boolean;
};

/**
 * @name 选品市场-分销价：价格整数部分使用20px展示，小数部分使用16px展示
 */
export const ProductPrice = (props: Props) => {
  const { price, maxPrice: max, clearZero = false } = props;

  const { showSymbol, lgSizeContent, smSizeContent, showStartText } =
    useMemo(() => {
      if (price === NO_GLOBAL_COST_AUTH_TEXT) {
        return {
          showSymbol: false,
          lgSizeContent: price,
          smSizeContent: '',
          showStartText: false,
        };
      }

      let lgSizeContent = '',
        smSizeContent = '',
        showSymbol = false,
        showStartText = false;

      if (!price || Number(price) === -2) {
        showSymbol = true;
        lgSizeContent = PLACEHOLDER;
      } else if (Number(price) === -1) {
        smSizeContent = '合作后查看';
      } else {
        showSymbol = true;
        showStartText = !isNil(max) && Number(price) !== Number(max);

        const min = clearZero ? clearSuffixZero(price) : price;
        const [integer = '', decimal = ''] = min.split('.');
        lgSizeContent = `${integer}${decimal ? '.' : ''}`;
        smSizeContent = `${decimal}`;
      }

      return {
        showSymbol,
        lgSizeContent,
        smSizeContent,
        showStartText,
      };
    }, [clearZero, max, price]);

  return (
    <Flex wrap="nowrap" align="baseline" className="text-red-5">
      {showSymbol ? <span className="text-[16px]">{symbols.yuan}</span> : null}
      <span className="text-[20px]">{lgSizeContent}</span>
      <span className="text-[16px]">
        {smSizeContent}
        {showStartText ? <> 起</> : null}
      </span>
    </Flex>
  );
};
