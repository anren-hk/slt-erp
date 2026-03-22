import { useMemo } from 'react';
import { StatementInfoTypeEnum } from '../types';
import {
  basicAnonTagListEnable,
  basicTagListTenantTag,
  BasicTagType,
} from '@slt/services';
import { useQuery } from '@slt/net-query';

type UseProductTagOptions = {
  infoType: StatementInfoTypeEnum;
  tenantId?: string;
};

export const useProductTag = (options: UseProductTagOptions) => {
  const { infoType, tenantId } = options;

  const tagRequest =
    infoType === StatementInfoTypeEnum.详情
      ? basicTagListTenantTag
      : basicAnonTagListEnable;
  const { data: goodsTagData } = useQuery(
    tagRequest({
      tagType: BasicTagType['商品标签'],
      tenantId: infoType === StatementInfoTypeEnum.详情 ? undefined : tenantId,
    }),
  );
  const { data: systemsGoodsTagData } = useQuery(
    tagRequest({
      tagType: BasicTagType['系统商品标签'],
      tenantId: infoType === StatementInfoTypeEnum.详情 ? undefined : tenantId,
    }),
  );

  const productTagOptions = useMemo(() => {
    return [
      ...(goodsTagData?.list ?? []),
      ...(systemsGoodsTagData?.list ?? []),
    ];
  }, [goodsTagData, systemsGoodsTagData]);

  return {
    productTagOptions,
  };
};
