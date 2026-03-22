import { useShopList } from '@/hooks/useShopList';
import {
  ApiTableSelect,
  Checkbox,
  ColumnWidth,
  Flex,
  Typography,
  useAuthProps,
  type ApiTableSelectProps,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicShopSearchInput,
  type BasicShopSearchInputDTO,
} from '@slt/services';
import { isNil } from 'lodash-es';
import { PLACEHOLDER } from '@slt/utils';
import { useEnableOperation } from '../../hooks/useEnableOperation';
import { AddShopModal, BasicShopType } from '@/components/biz';
import type { CommonRecord } from '@slt/base-utils';
import { getValueByExtra } from '@/utils/extra';

type IShopSelectProps = Partial<ApiTableSelectProps> & {
  /**
   * 显示新增店铺按钮
   * @default true
   */
  showAddBtn?: boolean;
};

const getSelectTableColumns = (
  selectField: string,
): TableColumnType<BasicShopSearchInputDTO>[] => [
  {
    width: ColumnWidth.BillNo,
    key: selectField,
    title: '店铺名称',
  },
  {
    key: 'enable',
    title: '状态',
    render: (_, record) => {
      const enable = getValueByExtra<boolean>(record, 'enable');
      if (isNil(enable)) {
        return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
      }

      const txt = Boolean(enable) === true ? '启用' : '停用';
      return <Typography.Text title={txt}>{txt}</Typography.Text>;
    },
  },
];

/**
 * 公共店铺表格下拉选择组件（带显示停用多选）
 * @error 如果自己传入request，可能需要和selectTableProps结合使用
 */
export const ShopTableSelect = (props: IShopSelectProps) => {
  const {
    request = basicShopSearchInput,
    showAddBtn = true,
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
    id = 'shopTableSelect_1760433637945',
    selectField = 'key',
    selectValueField = 'value',
    columns = getSelectTableColumns(
      selectField,
    ) as TableColumnType<CommonRecord>[],
    ...restSelectTableProps
  } = selectTableProps || {};

  const { hasAuth } = useAuthProps({ authId: '172' });
  const { shopTypeList } = useShopList();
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
          {showAddBtn && hasAuth ? (
            <AddShopModal
              authId="172"
              triggerButtonProps={{ type: 'primary' }}
              basicShopType={BasicShopType.SimpleShop}
              shopTypeList={shopTypeList}
              onReload={() => {}}
              trigger={(onClick) => (
                <Typography.Link onClick={onClick}>新增店铺</Typography.Link>
              )}
            />
          ) : undefined}
        </Flex>
      }
    />
  );
};
