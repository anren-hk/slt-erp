import { Condition, Tag, Typography } from '@slt/base-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { DistributionTypeEnum, GoodsCombineType } from '@slt/utils';
import React, { useMemo } from 'react';

type Props = {
  record: BasicGoodsPageSkuDTO;
  smallSize?: boolean;
  combineTab?: boolean;
  distributionTab?: boolean;
};

/** 展示商品编码，判断类型显示组合/分销标签 */
export const GoodsNoContent = (props: Props) => {
  const {
    record,
    smallSize = false,
    combineTab = false,
    distributionTab = false,
  } = props;
  const { type, distributionType, goodsNo = '' } = record;

  /** 是否为组合商品 */
  const isCombine = useMemo(() => type === GoodsCombineType['组合'], [type]);

  /** 普通分销商品需展示分销标签 */
  const showDistributionTag = useMemo(
    () =>
      !isCombine &&
      !distributionTab &&
      distributionType === DistributionTypeEnum.Distribution,
    [distributionTab, distributionType, isCombine],
  );

  const showCombineTag = useMemo(
    () => isCombine && !combineTab,
    [combineTab, isCombine],
  );

  const tagStyle = useMemo(
    () => (smallSize ? { padding: '0 4px', marginRight: 4 } : {}),
    [smallSize],
  );

  return (
    <Typography.Text className="flex">
      <Condition visible={showCombineTag}>
        <Tag color="red" style={tagStyle}>
          组合
        </Tag>
      </Condition>
      <Condition visible={showDistributionTag}>
        <Tag color="blue" style={tagStyle}>
          分销
        </Tag>
      </Condition>
      <Typography.Text ellipsis title={goodsNo}>
        {goodsNo}
      </Typography.Text>
    </Typography.Text>
  );
};
