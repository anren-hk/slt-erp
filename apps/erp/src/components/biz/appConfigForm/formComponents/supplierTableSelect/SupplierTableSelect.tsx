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
  basicSupplierMerchantSelectInputMore,
  type BasicSupplierMerchantSelectInputVO,
} from '@slt/services';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';
import { getTagBySelect, type TagSelectType } from '@/utils/tags';
import { useState } from 'react';
import { PLACEHOLDER, type CommonSelectValue } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useEnableOperation } from '../../hooks/useEnableOperation';
import type { CommonRecord } from '@slt/base-utils';
import { getValueByExtra } from '@/utils/extra';

const getSelectTableColumns = (
  selectField: string,
): TableColumnType<BasicSupplierMerchantSelectInputVO>[] => [
  {
    width: ColumnWidth.BillNo,
    key: selectField,
    title: '供应商名称',
    render: (text, record) => {
      if (!text) {
        return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
      }

      const TagElement = getTagBySelect({ option: record });
      return (
        <Typography.Text ellipsis>
          {TagElement}
          {text}
        </Typography.Text>
      );
    },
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
 * 公共供应商表格下拉选择组件（带显示停用多选）
 * @description 该组件默认使用接口basicSupplierMerchantSelectInputMore，
 * 该接口默认只查普通供应商，不支持带其他查询条件（如合作状态等），
 * 如该接口不满足接口所需，再考虑传入自定义接口，
 * 如果自己传入request，可能需要和selectTableProps结合使用，
 * 因为需要selectField和selectValueField来从接口返回结果取值。
 */
export const SupplierTableSelect = (
  props: Partial<ApiTableSelectProps> & {
    /** 协同tag的tip提示 */
    collaborateTagTip?: string;
    /** 是否需要输入框回显tag */
    isInputShowTag?: boolean;
  },
) => {
  const {
    request = basicSupplierMerchantSelectInputMore,
    params,
    fieldProps,
    selectTableProps,
    collaborateTagTip,
    prefix: customPrefix,
    onChange,
    isInputShowTag = false,
    ...restProps
  } = props;
  const {
    onDropdownVisibleChange: onDropdownVisibleChangeProps,
    ...restFieldProps
  } = fieldProps || {};
  const {
    id = 'clientTableSelect_1758608716445',
    selectField = 'label',
    selectValueField = 'value',
    columns = getSelectTableColumns(
      selectField,
    ) as TableColumnType<CommonRecord>[],
    ...restSelectTableProps
  } = selectTableProps || {};

  const { hasAuth } = useAuthProps({ authId: '132' });
  const { openTab } = useOpenTab();
  const [prefix, setPrefix] = useState<JSX.Element>();
  const { selectRef, requestRef, enable, setEnable, handleEnable } =
    useEnableOperation();

  const handleChange = (
    selectValue?: CommonSelectValue,
    option?: TagSelectType,
  ) => {
    if (!isInputShowTag) {
      onChange?.(selectValue, option);
      return;
    }

    const prefixEle = getTagBySelect({
      option,
      collaborateTagTip,
      isSelectTag: false,
    });
    setPrefix(prefixEle);
    onChange?.(selectValue, option);
  };

  const getPrefix = () => {
    if (customPrefix) {
      return customPrefix;
    }
    if (isInputShowTag) {
      return prefix;
    }
  };

  return (
    <ApiTableSelect
      prefix={getPrefix()}
      request={request}
      {...restProps}
      requestRef={requestRef}
      params={{
        // 默认只展示启用
        enable: true,
        ...params,
      }}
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
            <Typography.Link
              onClick={() => {
                openTab(routerMap.supplierAdd.route);
              }}
            >
              新增供应商
            </Typography.Link>
          ) : undefined}
        </Flex>
      }
      onChange={handleChange}
    />
  );
};
