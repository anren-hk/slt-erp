import { ApiSelect } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  platformRolloutFareTemplates,
  type FareTemplateVO,
  type QueryShopListDTO,
} from '@slt/services';
import { useCallback, useMemo } from 'react';

type Props = {
  shopInfo: QueryShopListDTO;
  value?: FareTemplateVO;
  onChange?: (value: FareTemplateVO) => void;
};

export const TemplateListItem = (props: Props) => {
  const { shopInfo, value, onChange } = props;

  const selectValue = useMemo(() => {
    return value?.fareTemplateId
      ? {
          label: value.fareTemplateName,
          value: value.fareTemplateId,
        }
      : undefined;
  }, [value]);

  const onSelectChange = useCallback(
    (value: CommonRecord | undefined) => {
      const newVal = value?.platformFareTemplateId
        ? {
            shopId: shopInfo.id,
            shopName: shopInfo.shopName,
            fareTemplateId: value.platformFareTemplateId,
            fareTemplateName: value.platformFareTemplateName,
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
      request={() => platformRolloutFareTemplates({ shopId: shopInfo.id })}
      fieldNames={{
        label: 'platformFareTemplateName',
        value: 'platformFareTemplateId',
      }}
      labelInValue
      value={selectValue}
      placeholder="请选择运费模板"
      showSearch={false}
      onChange={(_, option) => {
        onSelectChange(option);
      }}
    />
  );
};
