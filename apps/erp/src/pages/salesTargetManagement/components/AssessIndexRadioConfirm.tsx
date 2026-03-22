import {
  Modal,
  Radio,
  type FormInstance,
  type RadioChangeEvent,
} from '@slt/base-ui';
import { useCallback } from 'react';
import { enumToOptions } from '@slt/utils';
import {
  AssessmentIndexEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { isNil } from 'lodash-es';
import { useDetailListContext } from './targetSettingDetailTable/utils/PageContext';

type AssessIndexRadioConfirmProps = {
  form: FormInstance<StockSaleTargetCreateParamsFormValue>;
  isHasEdit: React.MutableRefObject<boolean>;
  isView: boolean;
  value?: number;
  onChange?: (value: number) => void;
  getFormDefaultValues: (options: {
    assessDimension: number;
    isSplitToDepartment: boolean;
    isSplitToStore: boolean;
    isSplitToMonth: boolean;
  }) => void;
};

export const AssessIndexRadioConfirm = (
  props: AssessIndexRadioConfirmProps,
) => {
  const { form, isHasEdit, isView, value, onChange, getFormDefaultValues } =
    props;
  const {
    removeSelectedDepartmentAll,
    removeAllShopOptions,
    removeAllGoodOptions,
  } = useDetailListContext();

  const handleValueChange = useCallback(
    (e: RadioChangeEvent) => {
      const newValue = e.target.value as number;
      const {
        totalTarget,
        assessDimension,
        decomposeDept,
        decomposeShop,
        decomposeMonth,
      } = form.getFieldsValue();

      if (!isHasEdit.current && isNil(totalTarget)) {
        onChange?.(newValue);
        getFormDefaultValues({
          assessDimension,
          isSplitToDepartment: !!decomposeDept,
          isSplitToStore: !!decomposeShop,
          isSplitToMonth: !!decomposeMonth,
        });
        form.setFieldValue('totalTarget', undefined);
        removeSelectedDepartmentAll();
        removeAllShopOptions();
        removeAllGoodOptions();
        return;
      }

      Modal.confirm({
        content: '请确认是否切换【考核指标】，切换后会清空当前所填写数据？',
        onOk: () => {
          onChange?.(newValue);
          getFormDefaultValues({
            assessDimension,
            isSplitToDepartment: !!decomposeDept,
            isSplitToStore: !!decomposeShop,
            isSplitToMonth: !!decomposeMonth,
          });
          form.setFieldValue('totalTarget', undefined);
          removeSelectedDepartmentAll();
          removeAllShopOptions();
          removeAllGoodOptions();
        },
        onCancel: () => {
          const oldValue =
            newValue === AssessmentIndexEnumObj.销售额
              ? AssessmentIndexEnumObj.销售数量
              : AssessmentIndexEnumObj.销售额;
          form.setFieldValue('assessIndex', oldValue);
        },
      });
    },
    [
      isHasEdit,
      form,
      getFormDefaultValues,
      removeSelectedDepartmentAll,
      removeAllShopOptions,
      removeAllGoodOptions,
      onChange,
    ],
  );

  return (
    <Radio.Group
      value={value}
      disabled={isView}
      options={enumToOptions(AssessmentIndexEnumObj)}
      onChange={handleValueChange}
    />
  );
};
