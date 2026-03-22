import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import type { TableColumnType } from '@slt/base-ui';
import { Modal, msgSuccess, Space, Switch, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationLogModal, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  omsAfterSaleStrategyDelete,
  omsAfterSaleStrategyEnable,
} from '@slt/services';
import { useCallback, useMemo, useRef, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ExpirationText,
  ShowShopOrDistributorModal,
  StrategyValidate,
} from '../components';
import { EFFECTIVE_STATUS_OPTIONS, STRATEGY_OPTIONS } from '../constant';
import { AfterSaleAutoPermissionEnum } from '../permission';
import type { AfterSaleSellerStrategyListVO } from '@slt/services';
import { SystemLogType } from '@slt/utils';

export const useColumns = () => {
  const { openTab } = useOpenTab();

  const [searchParams] = useSearchParams();
  const shopId = searchParams.get('shopId');
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { mutate: enableStrategy } = useMutation(omsAfterSaleStrategyEnable);
  const { mutate: deleteMonitorStrategy } = useMutation(
    omsAfterSaleStrategyDelete,
  );

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });
  const actionColumn: TableColumnType<AfterSaleSellerStrategyListVO> =
    useMemo(() => {
      return {
        title: '操作',
        key: 'action',
        fixed: 'right',
        width: 150,
        render: (_: unknown, record) => {
          const { id, bizSubType } = record;

          return (
            <Space>
              <Typography.Link
                authId={AfterSaleAutoPermissionEnum.编辑}
                onClick={() => {
                  openTab(routerMap.afterSaleAutoStrategyEdit.route, {
                    search: { id, type: bizSubType },
                  });
                }}
              >
                编辑
              </Typography.Link>
              <StrategyValidate
                id={id || ''}
                trigger={
                  <Typography.Link authId={AfterSaleAutoPermissionEnum.验证}>
                    验证
                  </Typography.Link>
                }
              />
              <Typography.Link
                authId={AfterSaleAutoPermissionEnum.删除}
                onClick={() => {
                  Modal.confirm({
                    title: '提示',
                    content: '是否确认删除所选数据',
                    type: 'info',
                    onOk: async () => {
                      const res = await deleteMonitorStrategy({ id: id || '' });
                      if (res.success) {
                        msgSuccess('删除成功');
                        reloadTable?.();
                      }
                    },
                  });
                }}
              >
                删除
              </Typography.Link>

              <OperationLogModal
                operateModule={routerMap.afterSaleAuto.name}
                searchSource={SystemLogType.ERP}
                tableId={id || ''}
                id={record.id}
              />
            </Space>
          );
        },
      };
    }, [reloadTable, openTab, deleteMonitorStrategy]);

  const columns: TableColumnType<AfterSaleSellerStrategyListVO>[] =
    useMemo(() => {
      return [
        {
          title: '策略名称',
          key: 'strategyName',
        },
        {
          title: '策略模板',
          key: 'bizSubTypeName',
          width: 140,
        },
        {
          title: '执行操作',
          key: 'action',
        },
        {
          title: '启用状态',
          key: 'status',
          render: (status: boolean, record): ReactNode => {
            return (
              <Switch
                checked={status}
                enableAuthId={AfterSaleAutoPermissionEnum.启用}
                disuseAuthId={AfterSaleAutoPermissionEnum.禁用}
                onChange={async (checked) => {
                  const res = await enableStrategy({
                    id: record?.id || '',
                    status: checked,
                  });
                  if (res.success) {
                    msgSuccess('操作成功');
                    reloadTable?.();
                  }
                }}
              />
            );
          },
        },
        {
          title: '有效期',
          key: 'effectiveStatusCaption',
          width: 330,
          render: (
            value: '长期有效' | '生效中' | '已失效' | '未开始',
            record,
          ) => {
            return (
              <ExpirationText
                startTime={record?.activeTimeStart || ''}
                endTime={record?.activeTimeEnd || ''}
                status={value}
              />
            );
          },
        },
        {
          title: '关联店铺',
          key: 'relatedShopIdSet',
          render: (value: string[]) => {
            return <ShowShopOrDistributorModal shopIds={value ?? []} />;
          },
        },
        // {
        //   title: '关联供应商',
        //   key: 'supplierIds',
        //   render: (value: number) => {
        //     return value ? value : 0;
        //   },
        // },
        {
          width: 'time',
          title: '创建时间',
          key: 'gmtCreate',
        },
        {
          title: '创建人',
          key: 'createUserName',
          render: (value: number) => {
            return value ? value : 0;
          },
        },
        {
          width: 'time',
          title: '修改时间',
          key: 'gmtModified',
        },
        {
          ...actionColumn,
        },
      ];
    }, [actionColumn, reloadTable, enableStrategy]);

  const searchColumns = useMemo(() => {
    return [
      {
        type: 'select',
        key: 'bizSubTypeList',
        formItemProps: {
          label: '策略模板',
          name: 'bizSubTypeList',
        },
        fieldProps: {
          placeholder: '请选择',
          labelInValue: false,
          mode: 'multiple',
          options: STRATEGY_OPTIONS.map((el) => ({
            label: el.title,
            value: el.id,
            disabled: el.disabled,
          })),
        },
      },
      {
        key: 'shopIdList',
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
          name: 'shopIdList',
          initialValue: shopId ? [shopId] : undefined,
        },
      },
      {
        type: 'select',
        formItemProps: { label: '生效状态', name: 'effectiveStatusList' },
        fieldProps: {
          mode: 'multiple',
          placeholder: '请选择',
          options: EFFECTIVE_STATUS_OPTIONS,
        },
      },
      {
        type: 'select',
        formItemProps: { label: '启用状态', name: 'status' },
        fieldProps: {
          placeholder: '请选择',
          options: [
            { label: '启用', value: true },
            { label: '停用', value: false },
          ],
        },
      },
    ];
  }, []);

  return {
    tableRef,
    columns,
    searchColumns,
    reloadTable,
  };
};
