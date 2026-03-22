import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ApiTableSelect,
  Checkbox,
  ColumnWidth,
  Flex,
  PlusOutlined,
  Typography,
  useAuthProps,
  type ApiTableSelectProps,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicWarehouseSelectInputMore,
  type WarehouseSelectInputMoreDTO,
} from '@slt/services';
import { PLACEHOLDER, WarehouseTypeEnum } from '@slt/utils';
import { isNil } from 'lodash-es';
import type { CommonRecord } from '@slt/base-utils';
import { useState } from 'react';
import { useEnableOperation } from '../../hooks/useEnableOperation';
import { getValueByExtra } from '@/utils/extra';

const getSelectTableColumns = (
  selectField: string,
): TableColumnType<WarehouseSelectInputMoreDTO>[] => [
  {
    width: ColumnWidth.Common,
    key: selectField,
    title: '仓库名称',
  },
  {
    width: ColumnWidth.BillNo,
    key: 'warehouseNo',
    title: '仓库编码',
  },
  {
    width: ColumnWidth.Common,
    key: 'warehouseType',
    title: '仓库类型',
    render: (_, record) => {
      // NOTE:在使用ApiTableSelect组件，因为搜索内容需要标红重新渲染，所以text会是一个元素，所以这里需要从record中取值
      const { warehouseType } = record;
      if (isNil(warehouseType)) {
        return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
      }

      const warehouseTypeName = WarehouseTypeEnum[warehouseType];
      return (
        <Typography.Text title={warehouseTypeName}>
          {warehouseTypeName}
        </Typography.Text>
      );
    },
  },
  {
    width: ColumnWidth.Common,
    key: 'categoryName',
    title: '仓库分类',
    render: (_, record) => {
      // NOTE:在使用ApiTableSelect组件，因为搜索内容需要标红重新渲染，所以text会是一个元素，所以这里需要从record中取值
      const { categoryName } = record;
      if (isNil(categoryName)) {
        return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
      }

      return (
        <Typography.Text title={categoryName}>{categoryName}</Typography.Text>
      );
    },
  },
  {
    key: 'enable',
    title: '仓库状态',
    render: (_, record) => {
      // NOTE:在使用ApiTableSelect组件，因为搜索内容需要标红重新渲染，所以text会是一个元素，所以这里需要从record中取值
      const enable = getValueByExtra<boolean>(record, 'enable');
      if (isNil(enable)) {
        return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
      }

      const txt = enable === true ? '启用' : '停用';
      return <Typography.Text title={txt}>{txt}</Typography.Text>;
    },
  },
];

/**
 * 公共仓库表格下拉选择组件（带显示停用多选）
 * @error 如果自己传入request，可能需要和selectTableProps结合使用
 */
export const WarehouseTableSelect = (props: Partial<ApiTableSelectProps>) => {
  const {
    request = basicWarehouseSelectInputMore,
    params,
    fieldProps,
    selectTableProps,
    ...restProps
  } = props;
  const {
    onDropdownVisibleChange: onDropdownVisibleChangeProps,
    ...restFieldProps
  } = fieldProps || {};
  const {
    id = 'warehouseSelect_1758352644495',
    selectField = 'label',
    selectValueField = 'value',
    columns = getSelectTableColumns(
      selectField,
    ) as TableColumnType<CommonRecord>[],
    ...restSelectTableProps
  } = selectTableProps || {};

  const { openTab } = useOpenTab();
  const { hasAuth } = useAuthProps({ authId: '142' });
  const { selectRef, requestRef, enable, setEnable } = useEnableOperation();
  // 是否显示虚拟仓
  const [isVirtualWarehouse, setIsVirtualWarehouse] = useState(false);

  const handleRequest = (params: CommonRecord) => {
    selectRef.current?.focus();
    const { resetRequest } = requestRef.current || {};
    void resetRequest?.(params);
  };

  return (
    <ApiTableSelect
      request={request}
      needLimitWidth={false}
      {...restProps}
      requestRef={requestRef}
      params={{
        // 默认只展示启用
        enable: true,
        warehouseTypeList: [WarehouseTypeEnum.实物仓],
        ...params,
      }}
      fieldProps={{
        ...restFieldProps,
        ref: selectRef,
        popupClassName: 'px-xs py-xs',
        onDropdownVisibleChange(open) {
          onDropdownVisibleChangeProps?.(open);
          if (!open) {
            setEnable(false);
            setIsVirtualWarehouse(false);
          }
        },
      }}
      selectTableProps={{
        id,
        selectField,
        selectValueField,
        columns,
        rowKey: selectValueField,
        ...restSelectTableProps,
      }}
      extraNode={
        <Flex className="h-full w-full" align="center" justify="space-between">
          <Flex>
            <Checkbox
              checked={enable}
              onChange={(e) => {
                setEnable(e.target.checked);
                const enableValue = e.target.checked ? undefined : true;
                const warehouseTypeList = isVirtualWarehouse
                  ? undefined
                  : [WarehouseTypeEnum.实物仓];
                handleRequest({ enable: enableValue, warehouseTypeList });
              }}
            >
              显示停用
            </Checkbox>
            <Checkbox
              checked={isVirtualWarehouse}
              onChange={(e) => {
                setIsVirtualWarehouse(e.target.checked);
                const enableValue = enable ? undefined : true;
                const warehouseTypeList = e.target.checked
                  ? undefined
                  : [WarehouseTypeEnum.实物仓];
                handleRequest({ enable: enableValue, warehouseTypeList });
              }}
            >
              显示虚拟仓
            </Checkbox>
          </Flex>

          <Flex>
            {hasAuth ? (
              <Typography.Link
                onClick={() => openTab(routerMap.warehouseAdd.route)}
              >
                <PlusOutlined className="mr-xxs" />
                新增仓库
              </Typography.Link>
            ) : undefined}
          </Flex>
        </Flex>
      }
    />
  );
};
