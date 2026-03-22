import { ApiSelect, Select } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  wxRolloutInvokeMerchantAddressList,
  type QueryShopListDTO,
} from '@slt/services';
import { useCallback, useMemo } from 'react';
import type { StoreAfterSaleAddressType } from './interface';

type Props = {
  shopInfo: QueryShopListDTO;
  value?: StoreAfterSaleAddressType;
  onChange?: (value: StoreAfterSaleAddressType | undefined) => void;
};

export const AfterSaleAddressItem = (props: Props) => {
  const { shopInfo, value, onChange } = props;

  const selectValue = useMemo(() => {
    return value?.merchantAddressId
      ? {
          label: value.merchantAddressName,
          value: value.merchantAddressId,
        }
      : undefined;
  }, [value]);

  const onSelectChange = useCallback(
    (value: CommonRecord | undefined) => {
      const newVal = value?.value
        ? {
            shopId: shopInfo.id,
            shopName: shopInfo.shopName,
            merchantAddressId: value.value,
            merchantAddressName: value.label,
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
        wxRolloutInvokeMerchantAddressList({ shopId: shopInfo.id })
      }
      labelInValue
      value={selectValue}
      placeholder="请选择售后地址"
      showSearch={false}
      customizeOptions={(options: any[]) => {
        return options.map((option) => {
          const label =
            `${option.addressInfo.userName}${option.addressInfo.telNumber}` +
            `${option.addressInfo.provinceName}/${option.addressInfo.cityName}/${option.addressInfo.countyName}/${option.addressInfo.detailInfo}`;

          return (
            <Select.Option value={option.addressId} key={option.addressId}>
              {label}
            </Select.Option>
          );
        });
      }}
      onChange={(value) => {
        onSelectChange(value);
      }}
    />
  );
};
