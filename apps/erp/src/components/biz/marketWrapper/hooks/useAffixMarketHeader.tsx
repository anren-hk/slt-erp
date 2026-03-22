import { MarketInput } from '@/pages/marketHome/components/marketInput/MarketInput';
import { useState } from 'react';

/** 判断MarketHeader是否需要固定，以及返回Affix组件的props */
export const useAffixMarketHeaderShowInput = (props?: {
  defaultKeyword?: string;
}) => {
  const { defaultKeyword } = props ?? {};
  const [affixed, setAffixed] = useState(false);

  return {
    affix: true,
    onAffixedChange: (affixed?: boolean) => {
      setAffixed(affixed ?? false);
    },
    extraNode: affixed ? (
      <MarketInput
        defaultValue={defaultKeyword}
        inputStyle={{
          width: 474,
          visibility: affixed ? 'visible' : 'hidden',
        }}
        autoCompleteStyle={{
          width: 474,
        }}
      />
    ) : null,
  };
};
