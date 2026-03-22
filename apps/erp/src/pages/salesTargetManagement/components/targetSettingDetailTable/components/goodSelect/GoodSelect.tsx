import { GoodsSkuDistributionType, GoodsTableSelect } from '@/components/biz';
import type { CommonSelectEnumString } from '@slt/utils';
import { useDetailListContext } from '../../utils/PageContext';
import { memo, useCallback, useMemo } from 'react';
import type { GoodsTableSelectProps } from '@/components/biz/appConfigForm/formComponents/goodsTableSelect/GoodsTableSelect.types';
import { type FormInstance } from '@slt/base-ui';
import type { StockSaleTargetCreateParamsFormValue } from '@/pages/salesTargetManagement/types';
import type { StockSaleTargetCreateDetailFormValue } from '../../types';
import { cloneDeep } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';

interface GoodSelectProps {
  isView: boolean;
  record: StockSaleTargetCreateDetailFormValue;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  value?: CommonSelectEnumString[];
  onChange?: (value?: CommonSelectEnumString[]) => void;
}

const GoodSelect = memo((props: GoodSelectProps) => {
  const { isView, value, record, form, onChange } = props;
  const { selectedGoodOptions, updateGoodSelection, removeGoodOptions } =
    useDetailListContext();

  const selectedRowKeys = useMemo(() => {
    return selectedGoodOptions?.map((item) => item.value) ?? [];
  }, [selectedGoodOptions]);

  const handleSetDetailList = useCallback(
    (newValue: CommonSelectEnumString[]) => {
      if (!form) {
        updateGoodSelection(newValue);
        onChange?.(newValue);
        return;
      }

      const { detailList } = form.getFieldsValue();
      // 从detailList中找到当前record的index
      const currentRecordIndex = detailList.findIndex(
        (item) => item.uid === record.uid,
      );

      if (currentRecordIndex > -1) {
        if (newValue.length <= 1) {
          updateGoodSelection(newValue);
          onChange?.(newValue);
          return;
        }

        // newValue.length > 1
        updateGoodSelection(newValue);
        // 拿到第一个，更新第一个，将剩余的追加到currentRecordIndex后面
        const valueList = cloneDeep(newValue);
        const firstValue = valueList.shift();
        if (!firstValue) {
          return;
        }

        const newRecord: StockSaleTargetCreateDetailFormValue = {
          ...record,
          goodsId: [firstValue],
        };

        // 从detailList中拿到currentRecordIndex之前的所有元素
        const beforeList = detailList.slice(0, currentRecordIndex);
        // 从detailList中拿到currentRecordIndex之后的所有元素
        const lastList = detailList.slice(currentRecordIndex + 1);
        const afterList: StockSaleTargetCreateDetailFormValue[] = valueList.map(
          (goodsId) => {
            return {
              uid: uuidv4(),
              goodsId: [goodsId],
            };
          },
        );
        const newDetailList = [
          ...beforeList,
          newRecord,
          ...afterList,
          ...lastList,
        ];
        form.setFieldValue('detailList', newDetailList);
      }
    },
    [form, record, updateGoodSelection, onChange],
  );

  const onTableChange = useCallback(
    (selectedValues?: CommonSelectEnumString | CommonSelectEnumString[]) => {
      if (!selectedValues) {
        onChange?.();
        removeGoodOptions(value);
        return;
      }

      const newValue = Array.isArray(selectedValues)
        ? selectedValues
        : [selectedValues];

      if (newValue.length === 0) {
        onChange?.();
        removeGoodOptions(value);
        return;
      }

      const valueItem = value?.[0];
      // NOTE:这里主要是为了处理通过...弹窗中选择商品后，会出现隐藏tag的情况，所以通过form设置数据
      if (!valueItem) {
        // 没有值说明是第一次选择，直接更新
        handleSetDetailList(newValue);
        return;
      }

      // 判断newValue中是有元素的value包含value的value
      const isCurrentGood = newValue.some(
        (item) => item.value === valueItem.value,
      );
      if (isCurrentGood) {
        // 如果包含，说明是同一个商品，直接更新
        updateGoodSelection(newValue);
        onChange?.(newValue);
        return;
      }

      // 如果newValue中不包含value的value，说明是不同的商品，需要先移除之前的商品，再更新
      removeGoodOptions(value);
      updateGoodSelection(newValue);
      onChange?.(newValue);
    },
    [
      value,
      onChange,
      removeGoodOptions,
      updateGoodSelection,
      handleSetDetailList,
    ],
  );

  return (
    <GoodsTableSelect
      manual
      disabled={isView}
      value={value}
      selectedRowKeys={selectedRowKeys}
      onChange={onTableChange as GoodsTableSelectProps['onChange']}
      isSpuDimension
      extraQueryGoodsParams={{
        enable: 1,
        excludeDistributionCombination: true,
      }}
      selectionModalProps={{
        echoData: () => {
          const selectValues = value;
          if (!selectValues) {
            return [];
          }
          if (Array.isArray(selectValues)) {
            // NOTE:保证弹窗中已选的值永远只有一个
            return [selectValues[0]].map((item) => ({
              goodsName: item.label,
              id: item.value,
            }));
          } else {
            return [
              {
                goodsName: (selectValues as CommonSelectEnumString).label,
                id: (selectValues as CommonSelectEnumString).value,
              },
            ];
          }
        },
      }}
      acceptGoodsTabs={[
        GoodsSkuDistributionType['商品'],
        GoodsSkuDistributionType['组合'],
        GoodsSkuDistributionType['分销'],
      ]}
    />
  );
});

export default GoodSelect;
