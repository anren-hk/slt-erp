import { TableOperationGroup, type TableColumnType } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type QueryFormListItem } from '@slt/biz-ui';
import {
  basicDistributorMerchantSelectInput,
  basicSupplierMerchantSelectInput,
  OpeningPayReceiveCharacterType,
} from '@slt/services';
import { EditModal } from './EditModal';
import { routerMap } from '@/router/routerMap';
import { SystemLogType } from '@slt/utils';

/** 供应商 */
export const getSupplierTableColumns = (p: {
  reload: () => Promise<void>;
}): Array<TableColumnType<CommonRecord>> => {
  const { reload } = p;

  return [
    { title: '供应商编码', key: 'charactarNo', width: 'action' },
    { title: '供应商名称', key: 'charactarName', width: 'action' },
    { title: '期初应付款', key: 'accountsReceivPay', width: 'remark' },
    { title: '期初预付款', key: 'advancesReceivPay', width: 'remark' },
    {
      title: '供应商状态',
      key: 'enable',
      width: 'number',
      render: (enable) => (enable ? '启用' : '停用'),
    },
    {
      title: '操作',
      key: 'opts',
      width: 'remark',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    charactarType={
                      OpeningPayReceiveCharacterType['供应商期初应付']
                    }
                    reload={reload}
                  />
                ),
                key: '修改期初',
                show: true,
                authId: '963',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.initialReceivablePayable.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742180947"
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

/** 物流公司 */
export const getLogisticsTableColumns = (p: {
  reload: () => Promise<void>;
}): Array<TableColumnType<CommonRecord>> => {
  const { reload } = p;

  return [
    { title: '物流编码', key: 'charactarNo', width: 'action' },
    { title: '物流名称', key: 'charactarName', width: 'action' },
    { title: '期初应付款', key: 'accountsReceivPay', width: 'remark' },
    { title: '期初预付款', key: 'advancesReceivPay', width: 'remark' },
    {
      title: '物流状态',
      key: 'enable',
      width: 'number',
      render: (enable) => (enable ? '启用' : '停用'),
    },
    {
      title: '操作',
      key: 'opts',
      width: 'remark',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    charactarType={
                      OpeningPayReceiveCharacterType['物流公司期初应付']
                    }
                    reload={reload}
                  />
                ),
                key: '修改期初',
                show: true,
                authId: '966',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.initialReceivablePayable.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742181131"
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

/** 客户 */
export const getCustomerTableColumns = (p: {
  reload: () => Promise<void>;
}): Array<TableColumnType<CommonRecord>> => {
  const { reload } = p;

  return [
    { title: '客户编码', key: 'charactarNo', width: 'action' },
    { title: '客户名称', key: 'charactarName', width: 'action' },
    { title: '期初应收款', key: 'accountsReceivPay', width: 'remark' },
    { title: '期初预收款', key: 'advancesReceivPay', width: 'remark' },
    {
      title: '客户状态',
      key: 'enable',
      width: 'number',
      render: (enable) => (enable ? '启用' : '停用'),
    },
    {
      title: '操作',
      key: 'opts',
      width: 'remark',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <EditModal
                    record={record}
                    charactarType={
                      OpeningPayReceiveCharacterType['客户期初应收']
                    }
                    reload={reload}
                  />
                ),
                key: '修改期初',
                show: true,
                authId: '969',
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.initialReceivablePayable.name}
                    searchSource={SystemLogType.ERP}
                    tableId="1742181147"
                    id={record.id}
                  />
                ),
                key: 'log',
                show: true,
              },
            ]}
          />
        );
      },
    },
  ];
};

/** 供应商 */
export const supplierSearchColumns: Array<QueryFormListItem> = [
  {
    type: 'supplierSelect',
    formItemProps: { label: '供应商', name: 'charactarId' },
    fieldProps: {
      placeholder: '请选择',
      searchKey: 'searchKey',
      request: (params: CommonRecord) =>
        basicSupplierMerchantSelectInput({ ...params, supplierType: 0 }),
    },
  },
  {
    type: 'select',
    formItemProps: { label: '供应商状态', name: 'enable' },
    fieldProps: {
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
];

/** 物流公司 */
export const logisticsSearchColumns: Array<QueryFormListItem> = [
  {
    type: 'logisticsCompanySelect',
    formItemProps: { label: '物流公司', name: 'charactarId' },
    fieldProps: {
      placeholder: '请选择',
      searchKey: 'searchKey',
      // TODO: situ 20250506 - 物流公司为什么用的供应商的接口查询？？？
      request: (params: CommonRecord) =>
        basicSupplierMerchantSelectInput({
          ...params,
          supplierType: 1,
          permission: false,
        }),
    },
  },
  {
    type: 'select',
    formItemProps: { label: '物流状态', name: 'enable' },
    fieldProps: {
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
];

/** 客户 */
export const customerSearchColumns: Array<QueryFormListItem> = [
  {
    type: 'clientSelect',
    formItemProps: { label: '客户', name: 'charactarId' },
    fieldProps: {
      placeholder: '请选择',
      searchKey: 'searchKey',
      request: basicDistributorMerchantSelectInput,
    },
  },
  {
    type: 'select',
    formItemProps: { label: '客户状态', name: 'enable' },
    fieldProps: {
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
];
