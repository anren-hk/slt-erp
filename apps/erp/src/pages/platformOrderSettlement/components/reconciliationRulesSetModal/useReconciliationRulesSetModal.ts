import { Form, msgSuccess, type ModalRef } from '@slt/base-ui';
import { useCallback, useRef, useState } from 'react';
import {
  platformBillTypeMap,
  type ReconciliationRulesFormValues,
  type ReconciliationRulesSetModalProps,
  type RulePlatformDTO,
} from './ReconciliationRulesSetModal.type';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformStatementRuleList,
  stockPlatformStatementRuleUpdate,
} from '@slt/services';

export const useReconciliationRulesSetModal = (
  props: ReconciliationRulesSetModalProps,
) => {
  const { tableRef } = props;

  const modalRef = useRef<ModalRef>(null);
  const [form] = Form.useForm<ReconciliationRulesFormValues>();

  const [platforms, setPlatforms] = useState<RulePlatformDTO[]>([]);

  const { mutate: echoAsync } = useMutation(stockPlatformStatementRuleList);
  const { mutate: saveAsync, isMutating: loading } = useMutation(
    stockPlatformStatementRuleUpdate,
  );

  const handleInit = useCallback(async () => {
    form.resetFields();
    const res = await echoAsync();
    if (res.success && res.data) {
      const platformList = res.data.reduce((total: RulePlatformDTO[], item) => {
        const { platformBillType, platformType } = item;
        if (platformBillType && platformType) {
          total.push({
            platformBillType,
            platformType,
            name: platformBillTypeMap[platformBillType] || '',
          });
        }

        return total;
      }, []);
      setPlatforms(platformList);

      form.setFieldsValue({
        rules: res.data.map((r) => {
          const {
            platformBillType,
            afterSaleCategoryList = [],
            saleCategoryList = [],
          } = r;
          return {
            platformBillType,
            saleList: saleCategoryList.map((o) => ({
              value: o.categoryId,
              label: o.categoryName,
            })),
            afterSaleList: afterSaleCategoryList.map((o) => ({
              value: o.categoryId,
              label: o.categoryName,
            })),
          };
        }),
      });
    }
  }, [echoAsync, form]);

  const handleFinish = useCallback(
    async (values: ReconciliationRulesFormValues) => {
      const { rules } = values;
      const params = rules.map((r) => {
        const { platformBillType, saleList = [], afterSaleList = [] } = r;
        return {
          platformBillType,
          saleCategoryIdList: saleList.map((o) => o.value),
          afterSaleCategoryIdList: afterSaleList.map((o) => o.value),
        };
      });
      const res = await saveAsync(params);
      if (res.success) {
        msgSuccess('设置成功');
        modalRef.current?.onClose();
        tableRef.current?.reload();
      }
    },
    [saveAsync, tableRef],
  );

  return {
    form,
    modalRef,
    loading,
    platforms,
    handleInit,
    handleFinish,
  };
};
