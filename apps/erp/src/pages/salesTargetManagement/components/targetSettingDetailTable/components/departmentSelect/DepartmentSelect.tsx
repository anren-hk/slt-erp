import type { StockSaleTargetCreateParamsFormValue } from '@/pages/salesTargetManagement/types';
import type { StockSaleTargetCreateDetailFormValue } from '../../types';
import { useDetailListContext } from '../../utils/PageContext';
import { Select, type FormInstance, type IOption } from '@slt/base-ui';
import { useCallback } from 'react';
import { cloneDeep } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';

interface DepartmentSelectProps {
  record: StockSaleTargetCreateDetailFormValue;
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  value?: IOption[];
  onChange?: (value?: IOption[]) => void;
}

export const DepartmentSelect = (props: DepartmentSelectProps) => {
  const { value, record, form, onChange } = props;

  const {
    updateDepartmentSelection,
    removeSelectedDepartment,
    getDepartmentOptions,
  } = useDetailListContext();

  const handleSetDetailList = useCallback(
    (newValue: IOption[]) => {
      if (!newValue || newValue.length === 0) {
        // 没有值说明是清空操作，直接移除已选的部门
        onChange?.();
        removeSelectedDepartment(value);
        return;
      }

      // NOTE：为了解决编辑时，在现有数据添加新数据，导致已选tag没有新追加一行的问题
      if (!form) {
        updateDepartmentSelection(newValue);
        onChange?.(newValue);
        return;
      }

      if (newValue.length === 1) {
        // 只选择了一个数据，就直接通过onChange更新
        updateDepartmentSelection(newValue);
        onChange?.(newValue);
        return;
      }

      // 以下不走onChange，通过form更新，即不会触发handleSave
      const copyValue = cloneDeep(newValue);
      const { decomposeShop, detailList } = form.getFieldsValue();
      // 先从dataSource中找到部门id不存的序号位置
      const currentIndex = detailList.findIndex(
        (item) => !item.deptId || item.deptId.length === 0,
      );

      const firstDeptItem = copyValue.shift();

      // 先从detailList中找到对应的部门
      const newDetailList = detailList.map((item) => {
        if (item.uid === record.uid) {
          if (decomposeShop) {
            return {
              ...item,
              objectId: [firstDeptItem],
              deptId: [firstDeptItem],
            } as StockSaleTargetCreateDetailFormValue;
          }
          return {
            ...item,
            deptId: [firstDeptItem],
          } as StockSaleTargetCreateDetailFormValue;
        }
        return item;
      });

      updateDepartmentSelection(newValue);
      if (currentIndex === -1) {
        // 表示没有空部门行，则直接追加数据
        copyValue.forEach((deptItem) => {
          const newItem: StockSaleTargetCreateDetailFormValue = {
            uid: uuidv4(),
            deptId: [deptItem],
          };
          if (decomposeShop) {
            newItem.objectId = [deptItem];
            newItem.children = [
              {
                uid: uuidv4(),
                objectId: undefined,
                shopId: undefined,
              },
            ];
          }

          newDetailList.push(newItem);
        });
      } else {
        // 在空行前面追加数据
        copyValue.forEach((deptItem, index) => {
          const newItem: StockSaleTargetCreateDetailFormValue = {
            uid: uuidv4(),
            deptId: [deptItem],
          };
          if (decomposeShop) {
            newItem.objectId = [deptItem];
            newItem.children = [
              {
                uid: uuidv4(),
                objectId: undefined,
                shopId: undefined,
              },
            ];
          }

          newDetailList.splice(currentIndex + index, 0, newItem);
        });
      }

      form.setFieldValue('detailList', newDetailList);
    },
    [
      record,
      value,
      form,
      updateDepartmentSelection,
      removeSelectedDepartment,
      onChange,
    ],
  );

  return (
    <Select<IOption[]>
      showSearch
      optionFilterProp="label"
      value={value}
      placeholder="请选择部门"
      labelInValue
      mode="multiple"
      allowClear
      options={getDepartmentOptions(value)}
      onChange={handleSetDetailList}
    />
  );
};
