import { SupplierSelect } from '@/components/biz';
import { Condition, Flex } from '@slt/base-ui';
import { net } from '@slt/net';
import {
  basicSupplierMerchantSelectInput,
  omsSaleOrderDisableProxy,
  omsSaleOrderSkuExistMerchant,
  SupplierListType,
} from '@slt/services';
import { useCallback, useState } from 'react';

type Props = {
  disabled?: boolean;
  value?: string;
  skuNo: string;
  onChange?: (value: string) => void;
};

export const MerchantSelect = (props: Props) => {
  const { value, skuNo, disabled, onChange } = props;

  const [fastSend, setFastSend] = useState(false);
  const [goodsExist, setGoodsExist] = useState(false);

  const requestGoodsExist = useCallback(
    async (merchantId: string, skuNo: string) => {
      const res = await net.fetch(
        omsSaleOrderSkuExistMerchant(merchantId, skuNo),
      );
      if (res.success) {
        setGoodsExist(!!res.data);
      }
    },
    [],
  );

  const requestFastSend = async (merchantId: string) => {
    const res = await net.fetch(omsSaleOrderDisableProxy(merchantId));
    if (res.success) {
      setFastSend(!!res.data);
    } else {
      requestGoodsExist(merchantId, skuNo);
    }
  };

  const handleChange = (value: string) => {
    if (value && skuNo) {
      requestGoodsExist(value, skuNo);
      // requestFastSend(value);
    } else {
      setFastSend(false);
      setGoodsExist(false);
    }

    onChange?.(value);
  };

  return (
    <Flex vertical>
      <SupplierSelect
        allowClear
        value={value}
        onChange={handleChange}
        disabled={disabled}
        placeholder="请选择"
        request={basicSupplierMerchantSelectInput}
        params={{
          supplierListType: SupplierListType.CooperationSuppliers,
        }}
      />
      <Condition visible={!!(value && fastSend)}>
        <span style={{ whiteSpace: 'normal' }}>供应商已开启极速代发</span>
      </Condition>
      <Condition visible={!!(value && goodsExist)}>
        <span style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
          供应商不存在该商品，请更换供应商或换成供应商商品
        </span>
      </Condition>
    </Flex>
  );
};
