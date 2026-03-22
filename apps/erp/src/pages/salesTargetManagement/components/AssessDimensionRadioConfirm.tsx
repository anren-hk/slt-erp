import {
  Modal,
  Radio,
  type FormInstance,
  type RadioChangeEvent,
} from '@slt/base-ui';
import { useCallback } from 'react';
import { enumToOptions } from '@slt/utils';
import {
  AssessmentDimensionEnumObj,
  type StockSaleTargetCreateParamsFormValue,
} from '../types';
import { isNil } from 'lodash-es';
import { useDetailListContext } from './targetSettingDetailTable/utils/PageContext';

type AssessDimensionRadioConfirmProps = {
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

export const AssessDimensionRadioConfirm = (
  props: AssessDimensionRadioConfirmProps,
) => {
  const { form, isHasEdit, isView, value, onChange, getFormDefaultValues } =
    props;
  const {
    removeSelectedDepartmentAll,
    removeAllShopOptions,
    removeAllGoodOptions,
  } = useDetailListContext();

  const handleGetDefaultByCompany = useCallback(
    (newValue: number) => {
      // NOTE: 可能totalTarget不让清空
      form.setFieldsValue({
        totalTarget: undefined,
        decomposeMonth: true,
        decomposeDept: false,
        decomposeShop: false,
      });
      onChange?.(newValue);
      getFormDefaultValues({
        assessDimension: newValue,
        isSplitToDepartment: false,
        isSplitToStore: false,
        isSplitToMonth: true,
      });
    },
    [form, onChange, getFormDefaultValues],
  );

  const handleGetDefaultByOther = useCallback(
    (newValue: number) => {
      form.setFieldsValue({
        totalTarget: undefined,
        decomposeMonth: false,
        decomposeDept: false,
        decomposeShop: false,
      });
      onChange?.(newValue);
      getFormDefaultValues({
        assessDimension: newValue,
        isSplitToDepartment: false,
        isSplitToStore: false,
        isSplitToMonth: false,
      });
    },
    [form, onChange, getFormDefaultValues],
  );

  const handleGetDefault = useCallback(
    (newValue: number) => {
      if (newValue === AssessmentDimensionEnumObj.公司) {
        handleGetDefaultByCompany(newValue);
      } else {
        handleGetDefaultByOther(newValue);
      }

      removeSelectedDepartmentAll();
      removeAllShopOptions();
      removeAllGoodOptions();
    },
    [
      handleGetDefaultByCompany,
      handleGetDefaultByOther,
      removeSelectedDepartmentAll,
      removeAllShopOptions,
      removeAllGoodOptions,
    ],
  );

  const handleValueChange = useCallback(
    (e: RadioChangeEvent) => {
      const newValue = e.target.value as number;
      const { totalTarget } = form.getFieldsValue();

      if (!isHasEdit.current && isNil(totalTarget)) {
        handleGetDefault(newValue);
        return;
      }

      Modal.confirm({
        content: '请确认是否切换【考核维度】，切换后会清空当前所填写数据？',
        onOk: () => {
          handleGetDefault(newValue);
        },
      });
    },
    [handleGetDefault, isHasEdit, form],
  );

  return (
    <Radio.Group
      value={value}
      disabled={isView}
      options={enumToOptions(AssessmentDimensionEnumObj)}
      onChange={handleValueChange}
    />
  );
};
