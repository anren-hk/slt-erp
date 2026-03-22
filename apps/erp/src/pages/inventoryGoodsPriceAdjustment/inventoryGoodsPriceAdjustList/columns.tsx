import { TableOperationGroup, Tag, Typography } from '@slt/base-ui';
import type { BizTableRef, QueryFormListItem } from '@slt/biz-ui';
import { CommonBillStatusType, enumToOptions, TagColor } from '@slt/utils';
import type { TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { iacUserSelectInputMore } from '@slt/services';

import type { RefObject } from 'react';
import dayjs from 'dayjs';
import { GoodsSkuDistributionType } from '@/components/biz';

export const getColumns = (props: {
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  gotoEdit: (id: string, billStatus: number) => void;
  gotoDelete: (id: string, billStatus: number) => void;
  linkToInWarehouseDetail: (id: string) => void;
}): TableColumnType<CommonRecord>[] => {
  const { gotoEdit, gotoDelete, linkToInWarehouseDetail } = props;
  return [
    {
      width: 'billNo',
      title: '单据编号',
      dataIndex: 'billNo',
      key: 'billNo',
      render: (value, record) => {
        const { id } = record;
        return (
          <Typography.Link
            onClick={() => linkToInWarehouseDetail(id)}
            authId={{
              authId: '2260',
              authType: 'text',
            }}
          >
            {value}
          </Typography.Link>
        );
      },
    },
    {
      width: 'time',
      title: '单据日期',
      dataIndex: 'billDateTime',
      key: 'billDateTime',
    },
    {
      title: '仓库',
      dataIndex: 'warehouseName',
      key: 'warehouseName',
    },
    {
      title: '状态',
      dataIndex: 'billStatusText',
      key: 'billStatusText',
      render: (value: string, record) => {
        const { billStatus } = record;
        return <Tag color={TagColor[billStatus]}>{value}</Tag>;
      },
    },
    {
      title: '业务员',
      dataIndex: 'salesManName',
      key: 'salesManName',
    },
    {
      title: '部门',
      dataIndex: 'departmentName',
      key: 'departmentName',
    },
    {
      width: 'remark',
      title: '单据备注',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      width: 'time',
      title: '创建时间',
      dataIndex: 'gmtCreate',
      key: 'gmtCreate',
    },
    {
      width: 'time',
      title: '最后更新时间',
      dataIndex: 'gmtModified',
      key: 'gmtModified',
    },

    {
      width: 'action',
      fixed: 'right',
      title: '操作',
      key: 'operate',
      needExport: false,
      render: (_, record) => {
        const operationList = [
          {
            label: (
              <Typography.Link
                onClick={() => gotoEdit(record.id, record.billStatus)}
              >
                编辑
              </Typography.Link>
            ),
            key: 'edit',
            show: true,
            authId: '2257',
          },
          {
            label: (
              <Typography.Link
                onClick={() => gotoDelete(record.id, record.billStatus)}
              >
                删除
              </Typography.Link>
            ),
            key: 'del',
            show: true,
            authId: '2258',
          },
        ];
        return <TableOperationGroup operationList={operationList} />;
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
      },
    },
    {
      type: 'rangePicker',
      fieldProps: {
        needMinDate: true,
        fieldNames: {
          start: 'billDateTimeStart',
          end: 'billDateTimeEnd',
        },
        showTime: {
          defaultValue: [
            dayjs('00:00:00', 'HH:mm:ss'),
            dayjs('23:59:59', 'HH:mm:ss'),
          ],
        },
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
        initialValue: [
          dayjs().startOf('day').subtract(6, 'd'),
          dayjs().endOf('day'),
        ],
      },
    },
    {
      type: 'warehouseTableSelect',
      fieldProps: {
        allowClear: true,
        maxTagCount: 'responsive',
        mode: 'multiple',
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseIdList',
      },
    },
    {
      type: 'select',
      formItemProps: {
        label: '单据状态',
        name: 'billStatus',
      },
      fieldProps: {
        options: enumToOptions(CommonBillStatusType),
      },
    },
    {
      key: 'salesManId',
      type: 'staffTableSelect',
      fieldProps: {
        allowClear: true,
        placeholder: '请选择业务员',
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManId',
      },
    },
    {
      key: 'skuIdList',
      type: 'goodsTableSelect',
      fieldProps: {
        showDisabled: true,
        allowClear: true,
        labelInValue: true,
        placeholder: '请选择包含商品',
        acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
      },
      formItemProps: {
        label: '包含商品',
        name: 'skuIdList',
      },
    },

    {
      type: 'input',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
    },
  ];
};
