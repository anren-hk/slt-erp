import { ApiSelect } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  xhsPlatformRolloutLogisticsTemplates,
  type QueryShopListDTO,
} from '@slt/services';
import { useCallback, useMemo } from 'react';
import type { StoreLogisticsPlanType } from './interface';

type Props = {
  shopInfo: QueryShopListDTO;
  value?: StoreLogisticsPlanType;
  onChange?: (value: StoreLogisticsPlanType | undefined) => void;
};

export const LogisticsTemplateItem = (props: Props) => {
  const { shopInfo, value, onChange } = props;

  const selectValue = useMemo(() => {
    return value?.planInfoId
      ? {
          label: value.planInfoName,
          value: value.planInfoId,
        }
      : undefined;
  }, [value]);

  const onSelectChange = useCallback(
    (value: CommonRecord | undefined) => {
      const newVal = value?.planInfoId
        ? {
            shopId: shopInfo.id,
            shopName: shopInfo.shopName,
            planInfoId: value.planInfoId,
            planInfoName: value.planInfoName,
          }
        : {
            shopId: shopInfo.id,
            shopName: shopInfo.shopName,
          };

      onChange?.(newVal);
    },
    [onChange, shopInfo.id, shopInfo.shopName],
  );

  return (
    <ApiSelect
      request={() =>
        xhsPlatformRolloutLogisticsTemplates({ shopId: shopInfo.id })
      }
      fieldNames={{
        label: 'planInfoName',
        value: 'planInfoId',
      }}
      responsePath="logisticsPlans"
      labelInValue
      value={selectValue}
      placeholder="请选择物流模板"
      showSearch={false}
      onChange={(_, option) => {
        onSelectChange(option);
      }}
    />
  );
};
