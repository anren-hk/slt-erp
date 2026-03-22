import type { QueryFormListItem } from '@slt/biz-ui';
import { ColumnWidth, Flex, type TableColumnType } from '@slt/base-ui';
import {
  basicQueryShopList,
  type ResponseMallDeductionData,
} from '@slt/services';

export const useColumns = () => {
  const searchColumns: QueryFormListItem[] = [
    {
      type: 'shopSelect',
      formItemProps: {
        label: '店铺',
        name: 'shopId',
      },
      fieldProps: {
        request: basicQueryShopList,
        manual: true,
        fieldNames: {
          label: 'shopName',
          value: 'id',
          searchKey: 'shopName',
        },
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '类目名称',
        name: 'categoryName',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '是否维护',
        name: 'rateStatus',
      },
      fieldProps: {
        options: [
          {
            label: '已维护',
            value: 1,
          },
          {
            label: '未维护',
            value: 0,
          },
        ],
      },
    },
  ];

  const tableColumns: TableColumnType<ResponseMallDeductionData>[] = [
    {
      width: ColumnWidth.Action,
      title: '店铺名称',
      key: 'shopName',
    },
    {
      width: ColumnWidth.Action,
      title: '平台类型',
      key: 'platformType',
      render: (_, record) => {
        return (
          <Flex align="center">
            <img
              src={record.platformLogoUrl}
              alt="图标"
              className="mr-xs h-[30px] w-[30px]"
            />
            <span className="ml-2">{record.platformTypeDesc}</span>
          </Flex>
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '类目名称',
      key: 'categoryName',
    },
    {
      width: ColumnWidth.Number,
      title: '类目ID',
      key: 'categoryId',
    },
    {
      width: ColumnWidth.Action,
      title: '平台扣点（%）',
      key: 'chargeRate',
    },
    {
      width: ColumnWidth.Time,
      title: '更新时间',
      key: 'gmtModified',
    },
    {
      width: ColumnWidth.Action,
      title: '更新人',
      key: 'modifiedUserName',
    },
  ];

  return {
    searchColumns,
    tableColumns,
  };
};
