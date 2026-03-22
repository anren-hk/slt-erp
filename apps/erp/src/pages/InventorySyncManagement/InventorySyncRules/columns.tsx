import type { useOpenTab } from '@/hooks/useOpenTab';
import type { TableColumnType } from '@slt/base-ui';
import {
  Flex,
  Switch,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  OperationLogModal,
  TableDeleteConfirm,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { type YTRequest } from '@slt/net';
import type { NetQueryDataType } from '@slt/net-query';
import {
  basicDistributorMerchantSelectInput,
  type BatchDeleteStockSyncRuleRequest,
  type BatchEnableDisableRequest,
  type BatchOperationResultVO,
} from '@slt/services';
import type { ReactNode } from 'react';
import { effectStatus } from '../constants';
import { InventorySyncPermissions } from '../permission';
import { AddInventorySyncRuleModal } from './components/addInventorySyncRules';
import { DistributorModal } from './components/distributorModal';
import { ShowShopOrDistributorModal } from './components/showShopOrDistributorModal';
import { SystemLogType } from '@slt/utils';
import { routerMap } from '@/router/routerMap';

export const getTableColumns = (p: {
  openTab: ReturnType<typeof useOpenTab>['openTab'];
  mutateStockSyncDelete: (
    data?: BatchDeleteStockSyncRuleRequest,
  ) => Promise<NetQueryDataType<boolean>>;
  reload: () => Promise<void>;
  mutateStockSyncRulesEnableOrDisable: (
    data?: BatchEnableDisableRequest,
  ) => YTRequest<BatchOperationResultVO>;
}): Array<TableColumnType<CommonRecord>> => {
  const {
    openTab,
    reload,
    mutateStockSyncDelete,
    mutateStockSyncRulesEnableOrDisable,
  } = p;

  return [
    { title: '规则名称', key: 'ruleName' },
    { title: '优先级', key: 'priority' },
    {
      title: '启用状态',
      key: 'enable',
      render: (isEnable, record): ReactNode => {
        return (
          <Switch
            checked={isEnable}
            enableAuthId={InventorySyncPermissions.库存同步规则启用}
            disuseAuthId={InventorySyncPermissions.库存同步规则禁用}
            onChange={async (checked) => {
              await mutateStockSyncRulesEnableOrDisable({
                ids: [record?.id],
                enable: checked,
              });
              reload?.();
            }}
          />
        );
      },
    },
    {
      title: '同步店铺',
      key: 'shopList',
      render: (shopList, record): ReactNode => {
        return (
          <ShowShopOrDistributorModal
            isAll={record?.allShops}
            shopOrDistributorList={shopList}
          />
        );
      },
    },
    {
      title: '同步分销商',
      key: 'distributorList',
      render: (distributorList, record): ReactNode => {
        return (
          <DistributorModal
            isAll={record?.allDistributors}
            shopOrDistributorList={distributorList}
          />
        );
      },
    },
    {
      title: '生效状态',
      key: 'effectStatus',
      width: 350,
      render: (_, record): ReactNode => {
        const currentEffectStatus = effectStatus.find(
          (item: Record<string, any>) => item.value === record?.effectStatus,
        );
        return (
          <Flex gap={4}>
            {record?.effectStatus !== 4 ? (
              <Typography.Text>
                {record?.effectTimeStart}~{record?.effectTimeEnd}
              </Typography.Text>
            ) : null}
            <Tag color={currentEffectStatus?.color}>
              {currentEffectStatus?.label}
            </Tag>
          </Flex>
        );
      },
    },
    { title: '创建人', key: 'createUserName' },
    { title: '更新人', key: 'modifiedUserName' },
    { title: '创建时间', key: 'gmtCreate', width: 'time' },
    { title: '更新时间', key: 'gmtModified', width: 'time' },
    {
      title: '操作',
      key: 'opts',
      width: 'action',
      fixed: 'right',
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddInventorySyncRuleModal
                    type="edit"
                    id={record?.id}
                    reload={reload}
                  />
                ),
                authId: InventorySyncPermissions.库存同步规则编辑,
                key: '编辑',
                show: true,
              },
              {
                label: (
                  <TableDeleteConfirm
                    batchResult
                    tableId="1730813153"
                    onConfirm={() =>
                      mutateStockSyncDelete({ id: String(record.id) })
                    }
                    reload={reload}
                  />
                ),
                authId: InventorySyncPermissions.库存同步规则删除,
                key: '删除',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.inventorySyncRules.name}
                    searchSource={SystemLogType.ERP}
                    tableId={record.id}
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

export const searchConfigs: Array<QueryFormListItem> = [
  // {
  //   type: 'rangePicker',
  //   fieldProps: {
  //     fieldNames: {
  //       start: 'createTimeStart',
  //       end: 'createTimeEnd',
  //     },
  //     showTime: {
  //       defaultValue: [
  //         dayjs('00:00:00', 'HH:mm:ss'),
  //         dayjs('23:59:59', 'HH:mm:ss'),
  //       ],
  //     },
  //   },
  //   formItemProps: {
  //     label: '创建时间',
  //     name: 'createTime',
  //     initialValue: [
  //       dayjs().startOf('day').subtract(6, 'd'),
  //       dayjs().endOf('day'),
  //     ],
  //   },
  // },
  {
    type: 'input',
    key: 'ruleName',
    formItemProps: { label: '规则名称', name: 'ruleName' },
    fieldProps: { placeholder: '请输入' },
  },
  {
    formItemProps: {
      label: '规格编码',
      name: 'skuNoList',
    },
    key: 'skuNoList',
    type: 'batchInput',
    fieldProps: {
      placeholder: '请输入规格编码',
      allowClear: true,
    },
  },
  {
    formItemProps: {
      label: '商品编码',
      name: 'spuNoList',
    },
    key: 'spuNoList',
    type: 'batchInput',
    fieldProps: {
      placeholder: '请输入商品编码',
      allowClear: true,
    },
  },
  {
    type: 'select',
    formItemProps: { label: '生效状态', name: 'effectStatus' },
    fieldProps: {
      placeholder: '请选择',
      options: effectStatus,
    },
  },
  {
    key: 'shopIds',
    type: 'shopSelect',
    fieldProps: {
      mode: 'multiple',
      placeholder: '请选择店铺',
      params: {
        enable: true,
      },
    },
    formItemProps: {
      label: '店铺',
      name: 'shopIds',
    },
  },
  {
    type: 'clientSelect',
    formItemProps: {
      label: '分销商',
      name: 'distributorIds',
    },
    fieldProps: {
      labelInValue: false,
      mode: 'multiple',
      request: basicDistributorMerchantSelectInput,
      params: {
        cooperationStatus: 4, //4:已经合作的分销商
      },
    },
  },
  {
    type: 'select',
    formItemProps: { label: '启用状态', name: 'enable' },
    fieldProps: {
      placeholder: '请选择',
      options: [
        { label: '启用', value: true },
        { label: '停用', value: false },
      ],
    },
  },
];
