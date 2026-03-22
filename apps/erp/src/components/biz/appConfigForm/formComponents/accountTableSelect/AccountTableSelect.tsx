import {
  ApiTableSelect,
  Checkbox,
  Flex,
  Typography,
  useAuthProps,
  type ApiTableSelectProps,
  type TableColumnType,
} from '@slt/base-ui';
import {
  financeSettleAccountSelectInputV2,
  type BasicQueryDefaultAccountParams,
} from '@slt/services';
import { useAccountTypeOptions } from '@/hooks/data/useAccountTypeOptions';
import type { CommonRecord } from '@slt/base-utils';
import { PLACEHOLDER } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useEnableOperation } from '../../hooks/useEnableOperation';
import { AddOrEditAccountModal } from '@/components/biz';
import { getValueByExtra } from '@/utils/extra';

const getSelectTableColumns = (
  selectField: string,
): TableColumnType<BasicQueryDefaultAccountParams>[] => [
  {
    width: 'billNo',
    key: selectField,
    title: '账户名称',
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
 * 公共账户表格下拉选择组件（带显示停用多选）
 * @error 如果自己传入request，可能需要和selectTableProps结合使用
 */
export const AccountTableSelect = (props: Partial<ApiTableSelectProps>) => {
  const {
    request = financeSettleAccountSelectInputV2,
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
    id = 'accountTableSelect_1759128892874',
    selectField = 'key',
    selectValueField = 'value',
    columns = getSelectTableColumns(
      selectField,
    ) as TableColumnType<CommonRecord>[],
    ...restSelectTableProps
  } = selectTableProps || {};
  const { hasAuth } = useAuthProps({ authId: '109' });
  const { data: accountTypeOptions } = useAccountTypeOptions();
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
          {hasAuth ? (
            <AddOrEditAccountModal
              type="add"
              accountTypeOptions={accountTypeOptions}
              trigger={(onClick) => (
                <Typography.Link onClick={onClick}>新增账户</Typography.Link>
              )}
            />
          ) : undefined}
        </Flex>
      }
    />
  );
};
