import { Input, msgInfo, type FormInstance } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { basicGoodsGetSkuBySkyNo } from '@slt/services';
import { useGoodsStoreInfoContext } from '../context';
import { DistributionGoodsUnionType } from '@slt/utils';
import { formatGoodsSku, type DistributionSkuType } from './utils';
import type { MutableRefObject } from 'react';

interface Props {
  index: number;
  form: FormInstance<any>;
  disabled?: boolean;
  skuCodeRef: MutableRefObject<Record<string, string>>;
  value?: string;
  onAutoImport?: (data: DistributionSkuType) => void;
  onChange?: (value?: string) => void;
}

export const DistributionSkuCode = (props: Props) => {
  const { index, form, disabled, skuCodeRef, value, onAutoImport, onChange } =
    props;

  const { platformInfo: detail } = useGoodsStoreInfoContext();

  const { mutate } = useMutation(basicGoodsGetSkuBySkyNo);

  const handleBlur = async (newValue?: string) => {
    // 新增场景不需要
    if (!detail?.goodsId) {
      return;
    }

    // 只处理关联自有商品
    if (detail.goodsUnionType !== DistributionGoodsUnionType.商品信息) {
      return;
    }

    // 没值不处理
    if (!newValue?.trim()) {
      return;
    }

    const skuList = form.getFieldValue(
      'specificationDetails',
    ) as DistributionSkuType[];

    const currentSku = skuList[index];
    const key = currentSku.key;

    // 存在 id 表示已经存在的 sku
    if (currentSku.id) {
      return;
    }

    if (skuCodeRef.current?.[key] === newValue) {
      return;
    }

    if (skuCodeRef.current) {
      skuCodeRef.current[key] = newValue;
    }

    const { data } = await mutate({
      goodsId: detail.goodsId,
      goodsSkuNo: newValue,
    });

    if (data) {
      const skuIds = skuList.map((item) => item.goodsSkuId).filter(Boolean);
      const formatSku = formatGoodsSku(data);

      if (skuIds.includes(formatSku.goodsSkuId)) {
        return;
      }

      msgInfo(`${data.goodsSkuNo}在商品信息中已存在，系统已自动导入`);

      form.setFieldValue(
        'specificationDetails',
        skuList.map((item) => {
          if (item.key === key) {
            return {
              ...formatSku,
              key,
            };
          }

          return item;
        }),
      );

      onAutoImport?.(formatSku);
    }
  };

  return (
    <Input
      maxLength={50}
      disabled={disabled}
      size="small"
      placeholder="请输入"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      onBlur={(e) => handleBlur(e.target.value)}
    />
  );
};
