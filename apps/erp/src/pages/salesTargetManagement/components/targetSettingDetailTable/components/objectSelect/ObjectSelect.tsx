import type { BasicShopSearchInputDTO } from '@slt/services';
import {
  CaretDownOutlined,
  CaretRightOutlined,
  Flex,
  type FormInstance,
  type IOption,
} from '@slt/base-ui';
import type { StockSaleTargetCreateDetailFormValue } from '../../types';
import { ShopSelect } from '../shopSelect/ShopSelect';
import { DepartmentSelect } from '../departmentSelect/DepartmentSelect';
import type { StockSaleTargetCreateParamsFormValue } from '@/pages/salesTargetManagement/types';

interface ShopSelectProps {
  record: StockSaleTargetCreateDetailFormValue;
  expandedRowKeys?: string[];
  form?: FormInstance<StockSaleTargetCreateParamsFormValue>;
  value?: BasicShopSearchInputDTO[] | IOption[];
  onChange?:
    | ((value?: BasicShopSearchInputDTO[]) => void)
    | ((value?: IOption[]) => void);
  onExpand?: (record: StockSaleTargetCreateDetailFormValue) => void;
}

export const ObjectSelect = (props: ShopSelectProps) => {
  const { record, expandedRowKeys, value, form, onChange, onExpand } = props;
  const isDepartment = 'deptId' in record;

  if (isDepartment) {
    return (
      <Flex>
        <Flex
          onClick={() => onExpand?.(record)}
          style={{
            width: 20,
            cursor: 'pointer',
          }}
        >
          {expandedRowKeys?.includes(record.uid) ? (
            <CaretDownOutlined className="mr-xs" />
          ) : (
            <CaretRightOutlined />
          )}
        </Flex>
        <DepartmentSelect
          value={value as IOption[]}
          onChange={onChange as (value?: IOption[]) => void}
          record={record}
          form={form}
        />
      </Flex>
    );
  }

  return (
    <Flex className="ml-[20px]">
      <ShopSelect
        value={value as BasicShopSearchInputDTO[]}
        onChange={onChange as (value?: BasicShopSearchInputDTO[]) => void}
        record={record}
        form={form}
      />
    </Flex>
  );
};
