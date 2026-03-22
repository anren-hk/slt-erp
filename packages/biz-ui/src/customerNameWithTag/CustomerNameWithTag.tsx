import { Flex, Tag, TypographyV2 } from '@slt/base-ui';

import { MerchantSourceTypeEnum, PLACEHOLDER } from '@slt/utils';
import { useMemo } from 'react';

interface Props {
  text?: string;
  /** 是否可复制 */
  copyable?: boolean;
  /** 是否为协同客户类型 */
  isBillSynergy?: boolean;
  distributionSource?: MerchantSourceTypeEnum;
}

/**
 * 带协同或店铺标签的客户名称组件
 */
export const CustomerNameWithTag = (props: Props) => {
  const { copyable = false, text, isBillSynergy, distributionSource } = props;

  const tagCom = useMemo(() => {
    if (isBillSynergy) {
      return <Tag color="blue">协同</Tag>;
    }
    if (distributionSource === MerchantSourceTypeEnum.店铺创建) {
      return <Tag color="red">店铺</Tag>;
    }
  }, [distributionSource, isBillSynergy]);

  return (
    <Flex align="center" title={text} className="w-full">
      <Flex className="flex-none">{tagCom}</Flex>
      <TypographyV2.Text
        copyable={copyable ? !!text : false}
        className="w-0 flex-1"
      >
        {text || PLACEHOLDER}
      </TypographyV2.Text>
    </Flex>
  );
};
