import { firstCalculateTypeValue } from '@/pages/distributionPrice/constant';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBatchEditSpecialPrice,
  basicQueryDistributionPriceEnum,
  type MaterialEnumVO,
} from '@slt/services';
import { useCallback, useState } from 'react';
import type { BatchModifyPriceProps, ValuesType } from '../../../types';
import { checkIsCustomPrice } from '../../../utils';
import { CalculatePriceInputBasicPrice } from '@slt/biz-ui';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';

export const useBatchModifyPrice = (props: BatchModifyPriceProps) => {
  const { tableRef, record, sceneType, onOk, ...rest } = props;
  const [visible, setVisible] = useState(false);
  const [priceTypeOptions, setPriceTypeOptions] = useState<MaterialEnumVO[]>(
    [],
  );
  const [calculateOptions, setCalculateOptions] = useState<MaterialEnumVO[]>(
    [],
  );
  const [form] = Form.useForm<ValuesType>();

  const { costVisible } = useCostAuthContext();
  const {
    mutate: batchEditSpecialPrice,
    isMutating: batchEditSpecialPriceLoading,
  } = useMutation(basicBatchEditSpecialPrice);
  const { mutate: queryDistributionPriceEnum } = useMutation(
    basicQueryDistributionPriceEnum,
  );
  const updateType = Form.useWatch('updateType', form);

  const showModal = () => {
    // 单行操作或者，多行操作length > 0
    if (sceneType === 'colBatch' || record || getSelectedRowKeys()?.length) {
      if (record) {
        // 行操作，回显特殊价和折扣
        form.setFieldsValue({
          specialPrice: record.specialPrice ? +record.specialPrice : undefined,
          discountPrice: record.specialDiscount
            ? +record.specialDiscount
            : undefined,
        });
      }

      setVisible(true);
      void getDistributionPriceEnum();
    } else {
      msgWarn('请先勾选数据');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
  };

  const getDistributionPriceEnum = async () => {
    const res = await queryDistributionPriceEnum();
    if (res.success && res.data) {
      const { priceType = [], addOrSubCalculate = [] } = res.data || {};
      // 过滤掉固定值
      let filteredPriceType = priceType.filter(
        (item) => item.value !== CalculatePriceInputBasicPrice.固定值,
      );

      if (!costVisible) {
        // 这里接口返回的成本价枚举是3，不是2
        filteredPriceType = filteredPriceType.filter(
          (item) => item.value !== 3,
        );
      }

      setPriceTypeOptions([
        ...filteredPriceType,
        { label: '定价', value: CalculatePriceInputBasicPrice.定价 },
      ]);

      setCalculateOptions(addOrSubCalculate);
    }
  };

  const handleOk = () => {
    void form.validateFields().then(async (values) => {
      const { calculation, ...rest } = values;

      if (sceneType === 'colBatch') {
        // 如果是新增特殊价的商品批量修改，仅将表单数据通过回调回传
        onOk?.(values);
        handleCancel();
        return;
      }

      let calculationRequest = undefined;
      if (calculation) {
        const {
          basicPrice: priceType,
          percentage,
          operator,
          fixedValue: secondCalculateValue,
        } = calculation;
        let percentValue: number | undefined = percentage;
        let secondCalculateType: number | undefined = operator;
        let firstCalculateType: number | undefined = firstCalculateTypeValue;
        /**自定义 */
        const isCustom = checkIsCustomPrice({ priceType, priceTypeOptions });
        if (isCustom) {
          firstCalculateType = undefined;
          percentValue = undefined;
          secondCalculateType = undefined;
        }

        calculationRequest = {
          priceType,
          percentValue,
          firstCalculateType,
          secondCalculateType,
          secondCalculateValue,
        };
      }

      // 单行操作或者批量操作
      const idList = record ? [record.id] : getSelectedRowKeys();

      const params = {
        ...rest,
        coverDiscount: !!record,
        calculationRequest,
        idList,
      };
      const res = await batchEditSpecialPrice(params);
      if (res.success) {
        msgSuccess('操作成功');
        handleCancel();
        onReload();
      }
    });
  };

  const getSelectedRowKeys = useCallback(() => {
    return tableRef?.current?.getSelectedRows()?.selectedRowKeys;
  }, [tableRef]);

  const onReload = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  return {
    batchEditSpecialPriceLoading,
    visible,
    form,
    updateType,
    priceTypeOptions,
    calculateOptions,
    showModal,
    handleOk,
    handleCancel,
    ...rest,
  };
};
