import {
  CheckBeforeEdit,
  DeleteReceipt,
  GoodsSkuDistributionType,
} from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Tag, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
} from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { InventoryCheckListDetail } from '@slt/services';
import {
  batchDeleteInventoryCheck,
  deleteInventoryCheck,
  stockTakeUpdateOrDeleteCheck,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
  SystemLogType,
  TagColor,
  enumToOptions,
} from '@slt/utils';
import dayjs from 'dayjs';
import { useCallback, useMemo, useRef } from 'react';
import { CheckType } from '../inventoryReportLoss/type';

export const useInventoryCheck = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const params = useTabSearchParams();
  const resourceBillNo = params.get('resourceBillNo') || undefined;

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const { mutate: batchDeletePurchaseBill } = useMutation(
    batchDeleteInventoryCheck,
  );
  const { mutate: batchStockTakeBatchDelete } = useMutation(
    batchDeleteInventoryCheck,
  );

  const gotoEdit = useCallback(
    (id: string) => {
      openTab(routerMap.inventoryCheckEdit.route, {
        search: { id },
      });
    },
    [openTab],
  );
  /**新增单据 */
  const handleAddInventoryCount = useCallback(() => {
    openTab(routerMap.inventoryCheckAdd.route);
  }, [openTab]);

  /**点击单号跳转详情页面 */
  const linkToInWarehouseDetail = useCallback(
    (id: string) => {
      if (id) {
        openTab(routerMap.inventoryCheckDetail.route, {
          search: { id },
        });
      }
    },
    [openTab],
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '单据单号',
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
          label: '盘点日期',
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
          maxTagCount: 'responsive',
        },
        formItemProps: {
          label: '盘点仓库',
          name: 'warehouseId',
        },
      },
      {
        type: 'select',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enumToOptions(CommonBillStatusType),
        },
        formItemProps: {
          label: '单据状态',
          name: 'billStatusList',
        },
      },
      {
        key: 'takeUserId',
        type: 'staffTableSelect',
        fieldProps: {
          placeholder: '请选择盘点人',
        },
        formItemProps: {
          label: '盘点人',
          name: 'takeUserId',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'skuIdList',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
          acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
        },
        formItemProps: { label: '包含商品', name: 'skuIdList' },
      },
      {
        type: 'input',
        formItemProps: {
          label: '备注',
          name: 'remark',
        },
      },
    ];
  }, []);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<InventoryCheckListDetail>[] = [
      {
        width: 'billNo',
        title: '盘点单号',
        dataIndex: 'billNo',
        key: 'billNo',
        render: (value, record) => {
          const { id } = record;
          return (
            <Typography.Link
              authId={{
                authId: '2098',
                authType: 'text',
              }}
              onClick={() => linkToInWarehouseDetail(id)}
            >
              {value}
            </Typography.Link>
          );
        },
      },
      {
        width: 'time',
        title: '盘点日期',
        dataIndex: 'billDateTime',
        key: 'billDateTime',
      },
      {
        width: 'remark',
        title: '盘点仓库',
        dataIndex: 'warehouseName',
        key: 'warehouseName',
      },
      {
        width: 'remark',
        title: '单据状态',
        dataIndex: 'billStatusText',
        key: 'billStatusText',
        render: (value: string, record) => {
          const { billStatus } = record;
          return <Tag color={TagColor[billStatus]}>{value}</Tag>;
        },
      },
      {
        title: '创建来源',
        dataIndex: 'billCreateTypeText',
        key: 'billCreateTypeText',
      },
      {
        width: 'billNo',
        title: '外部单号',
        dataIndex: 'resourceBillNo',
        key: 'resourceBillNo',
      },
      {
        title: '盘点人',
        key: 'takeUserName',
        dataIndex: 'takeUserName',
      },
      {
        title: '部门',
        key: 'departmentName',
        dataIndex: 'departmentName',
      },
      {
        width: 'remark',
        title: '备注',
        key: 'remark',
        dataIndex: 'remark',
      },
      {
        width: 'time',
        title: '创建时间',
        key: 'gmtCreate',
        dataIndex: 'gmtCreate',
      },
      {
        width: 'time',
        title: '最后更新时间',
        key: 'gmtModified',
        dataIndex: 'gmtModified',
      },

      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <CheckBeforeEdit
                    authId="898"
                    receiptType={BillTypeEnum.盘点单}
                    beforeCheckRequestParams={{
                      id: record.id,
                      billNo: record.billNo,
                      businessType: BillBusinessType.盘点单库存盘点,
                      billStatus: record.billStatus,
                      checkType: CheckType.编辑,
                    }}
                    id={record.id}
                    beforeCheckRequest={stockTakeUpdateOrDeleteCheck}
                  />
                ),
                authId: '898',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <DeleteReceipt
                    authId="897"
                    receiptType={BillTypeEnum.盘点单}
                    id={record.id}
                    tableRef={tableRef}
                    beforeCheckRequestParams={{
                      id: record.id,
                      billNo: record.billNo,
                      businessType: BillBusinessType.盘点单库存盘点,
                      billStatus: record.billStatus,
                      checkType: CheckType.删除,
                    }}
                    beforeCheckRequest={stockTakeUpdateOrDeleteCheck}
                    deleteRequest={deleteInventoryCheck}
                  />
                ),
                authId: '897',
                key: 'del',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    operateModule={routerMap.inventoryCheck.name}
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
        ),
      },
    ];

    return columns;
  }, [linkToInWarehouseDetail]);

  return {
    tableRef,
    resourceBillNo,
    reloadTable,
    searchColumns,
    tableColumns,
    batchDeletePurchaseBill,
    batchStockTakeBatchDelete,
    handleAddInventoryCount,
  };
};
