import React from 'react';

import { Tag, Flex, TypographyV2 } from '@slt/base-ui';

import { DistributionTypeEnum } from '@slt/utils';

interface SpecificationCodeTextProps {
  text: string | undefined;

  distributionType: DistributionTypeEnum | undefined;
}

const SpecificationCodeText: React.FC<SpecificationCodeTextProps> = ({
  text,
  distributionType,
}) => {
  return (
    <Flex title={text} align="center">
      {distributionType === DistributionTypeEnum.Distribution ? (
        <Tag color="blue">分销</Tag>
      ) : null}
      <TypographyV2.Text className="w-0 flex-1" ellipsis>
        {text}
      </TypographyV2.Text>
    </Flex>
  );
};

export default SpecificationCodeText;
