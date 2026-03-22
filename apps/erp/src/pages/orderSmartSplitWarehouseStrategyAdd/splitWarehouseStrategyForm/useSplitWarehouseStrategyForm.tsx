import { useCallback, useMemo, useRef, useState } from 'react';
import { Form, type EditableTableRef } from '@slt/base-ui';
import type { RegionTreeOption } from '@slt/biz-ui';
import { useOrderStrategyEnumData } from '@/store/system';
import type {
  OrderStrategyFormValues,
  WarehouseAssignPriorityListDTO,
} from '@/components/biz';

export type SplitWarehouseStrategyFormProps = {
  /** 新增策略页/编辑策略页 */
  type: 'add' | 'edit';
  /** 编辑回显id */
  echoId?: string;
  /**是否开启库存智能分仓 */
  inventoryIntelligenceWarehouseEnable?: boolean;
};

export const useSplitWarehouseStrategyForm = (
  props: SplitWarehouseStrategyFormProps,
) => {
  const { type, inventoryIntelligenceWarehouseEnable = false } = props;
  const [warehouseAssignPriorityList, setWarehouseAssignPriorityList] =
    useState<WarehouseAssignPriorityListDTO[]>([]);

  const editableTableRef = useRef<EditableTableRef>(null);

  const [form] = Form.useForm<OrderStrategyFormValues>();

  const isEdit = useMemo(() => type === 'edit', [type]);

  const {
    flagType = [],
    orderSrcChannelEnum = [],
    orderBusinessTypeEnum = [],
  } = useOrderStrategyEnumData() || {};

  const updateDataSource = useCallback(
    (list: WarehouseAssignPriorityListDTO[]) => {
      form.setFieldsValue({
        warehouseAssignPriorityList: list,
      });
      setWarehouseAssignPriorityList(list);
    },
    [form],
  );

  const onValuesChange = useCallback(
    (values: OrderStrategyFormValues) => {
      if ('warehouseIds' in values && inventoryIntelligenceWarehouseEnable) {
        const selectedWarehouseList = values['warehouseIds'];
        if (selectedWarehouseList?.length) {
          /**移除未选中的仓库 */
          const newList = warehouseAssignPriorityList?.filter((item) =>
            selectedWarehouseList.find(
              (item2) => item.warehouseId === item2.value,
            ),
          );
          /**添加选中的仓库 */
          selectedWarehouseList?.forEach((item) => {
            if (
              !warehouseAssignPriorityList?.length ||
              !warehouseAssignPriorityList.find(
                (item2) => item.value === item2.warehouseId,
              )
            ) {
              newList.push({
                warehouseId: item.value,
                warehouseName: item.label,
              });
            }
          });
          updateDataSource(newList);
        } else {
          updateDataSource([]);
        }
      }
    },
    [
      warehouseAssignPriorityList,
      inventoryIntelligenceWarehouseEnable,
      updateDataSource,
    ],
  );

  const onEchoValues = useCallback(
    (values: OrderStrategyFormValues) => {
      if (inventoryIntelligenceWarehouseEnable) {
        setWarehouseAssignPriorityList(
          values?.warehouseAssignPriorityList || [],
        );
      }
    },
    [inventoryIntelligenceWarehouseEnable],
  );

  const onRowDataChange = useCallback(
    (
      row?: WarehouseAssignPriorityListDTO,
      list?: WarehouseAssignPriorityListDTO[],
    ) => {
      if (list?.length) {
        updateDataSource(list);
      }
    },
    [updateDataSource],
  );

  const onProvinceChange = useCallback(
    (provinces: RegionTreeOption[][], index?: number) => {
      const newList = warehouseAssignPriorityList.map((item, idx) => {
        if (index === idx) {
          return {
            ...item,
            provinces: provinces.map((item) => item[0]),
          };
        }
        return item;
      });
      updateDataSource(newList);
    },
    [warehouseAssignPriorityList, updateDataSource],
  );

  const onValidate = useCallback(async () => {
    return inventoryIntelligenceWarehouseEnable
      ? (editableTableRef.current?.validateFields() as Promise<boolean>)
      : true;
  }, [inventoryIntelligenceWarehouseEnable]);

  return {
    ...props,
    isEdit,
    form,
    flagType,
    orderSrcChannelEnum,
    orderBusinessTypeEnum,
    warehouseAssignPriorityList,
    editableTableRef,
    onProvinceChange,
    onEchoValues,
    onRowDataChange,
    onValuesChange,
    onValidate,
  };
};
