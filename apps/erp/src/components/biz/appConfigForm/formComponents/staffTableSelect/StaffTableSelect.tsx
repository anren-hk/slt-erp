import { useAuthCheckMap } from '@/hooks/useAuthCheckMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import {
  ApiTableSelect,
  Checkbox,
  ColumnWidth,
  Flex,
  Typography,
  type ApiTableSelectProps,
  type TableColumnType,
} from '@slt/base-ui';
import { useEnableOperation } from '../../hooks/useEnableOperation';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import {
  iacUserSelectInputMore,
  type UserSelectInputMoreItemDTO,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import { getValueByExtra } from '@/utils/extra';

const getSelectTableColumns = (
  selectField: string,
): TableColumnType<UserSelectInputMoreItemDTO>[] => [
  {
    width: ColumnWidth.BillNo,
    key: selectField,
    title: '职员名称',
  },
  {
    key: 'enable',
    title: '状态',
    render: (_, record) => {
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
 * 公共员工表格下拉选择组件（带显示停用多选）
 * @error 如果自己传入request，可能需要和selectTableProps结合使用
 */
export const StaffTableSelect = (props: Partial<ApiTableSelectProps>) => {
  const {
    request = iacUserSelectInputMore,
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
    id = 'staffTableSelect_1758530225288',
    selectField = 'label',
    selectValueField = 'value',
    columns = getSelectTableColumns(
      selectField,
    ) as TableColumnType<CommonRecord>[],
    ...restSelectTableProps
  } = selectTableProps || {};

  const { openTab } = useOpenTab();
  const { authCheckMap } = useAuthCheckMap();
  const { selectRef, requestRef, enable, setEnable, handleEnable } =
    useEnableOperation();

  return (
    <ApiTableSelect
      {...restProps}
      requestRef={requestRef}
      request={request}
      params={{
        // 默认只展示启用
        enable: true,
        ...params,
      }}
      hasPagination={false}
      needLimitWidth={false}
      fieldProps={{
        ...restFieldProps,
        ref: selectRef,
        onDropdownVisibleChange(open) {
          onDropdownVisibleChangeProps?.(open);
          if (!open) {
            setEnable(false);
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
        <Flex
          className="relative h-full w-full"
          align="center"
          justify="center"
        >
          <Flex className="absolute left-xxs">
            <Checkbox checked={enable} onChange={handleEnable}>
              显示停用
            </Checkbox>
          </Flex>
          {authCheckMap.staffInfo.add ? (
            <Typography.Link
              onClick={() => openTab(routerMap.staffInfoAdd.route)}
            >
              新增职员
            </Typography.Link>
          ) : undefined}
        </Flex>
      }
    />
  );
};
