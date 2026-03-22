import type { TableColumnType } from '@slt/base-ui';
import { type BizTableRef, type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { BillPurchasePageQueryDTO, TransferBillList } from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  DockingCloudWHBillStatusType,
  enumToOptions,
  TagColor,
} from '@slt/utils';

import {
  Modal,
  msgSuccess,
  TableOperationGroup,
  Tag,
  Typography,
} from '@slt/base-ui';

import {
  billTransferBillBatchDelete,
  billTransferBillCancel,
  billTransferBillCheckDeleteOrUpdate,
  billTransferBillDelete,
  billTransferBillPushCloudWarehouse,
  iacUserSelectInputMore,
} from '@slt/services';

import {
  CheckBeforeEdit,
  DeleteReceipt,
  GoodsSkuDistributionType,
} from '@/components/biz';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { useTabSearchParams } from '@/store/system';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useRef, useState } from 'react';
import { CheckType, DocumentStatus, OrderStatus } from './type';

const { Link } = Typography;

type InventoryCheckProps = {
  linkToInWarehouseDetail: (id: string) => void;
};

const billStatusListOptions = enumToOptions(DockingCloudWHBillStatusType);

// 单据状态默认选中非已取消
export const defaultBillStatusList = enumToOptions(
  DockingCloudWHBillStatusType,
  [DockingCloudWHBillStatusType.已取消],
).map((item) => item.value);

export const useInventoryReportLoss = (props: InventoryCheckProps) => {
  const { linkToInWarehouseDetail } = props;
  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const params = useTabSearchParams();
  const billNo = params.get('transferOutBillNo') || undefined;

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  useTabRefresh({
    refreshFunc: () => {
      reloadTable();
    },
  });

  const { mutate: batchDeletePurchaseBill } = useMutation(
    billTransferBillBatchDelete,
  );

  const { mutate: transferBillCancel } = useMutation(billTransferBillCancel);

  const { mutate: transferBillPushCloudWarehouse } = useMutation(
    billTransferBillPushCloudWarehouse,
  );

  const onRowClick = useCallback((record: BillPurchasePageQueryDTO) => {
    setSelectedRow(record);
  }, []);

  const beforeListData = useCallback(
    (dataSource: CommonRecord[], res: CommonRecord) => {
      const { list } = res;
      setSelectedRow(list?.length ? list[0] : undefined);
      return dataSource;
    },
    [],
  );

  /**
   * @description: 删除指定参数对象中某个键的值，如果该值在提供的数组 `value` 中存在。
   *
   * @param {CommonRecord} params - 需要删除键值对的对象
   * @param {string} key - 需要删除的键名。
   * @param {any[]} value - 包含可能匹配值的数组，
   * @return {void}
   */
  const deleteParamsKeyAndValue = useCallback(
    (params: CommonRecord, key: string, value: any[]) => {
      for (let i = 0; i < value.length; i++) {
        if (params[key] === value[i]) {
          delete params[key];
        }
      }
    },
    [],
  );

  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      const { departmentId, billDateTime } = params;
      const newParams: CommonRecord = {
        ...params,
        departmentId: departmentId?.length
          ? departmentId[departmentId.length - 1]
          : undefined,
        businessType: BillBusinessType.调拨单出库,
        billType: BillTypeEnum.调拨出库单,
      };
      if (!isNil(billDateTime)) {
        newParams.billDateTimeStart = formatDateAndTime(billDateTime[0]);
        newParams.billDateTimeEnd = formatDateAndTime(billDateTime[1]);
        delete newParams.billDateTime;
      }
      if (
        Object.prototype.hasOwnProperty.call(newParams, 'skuId') &&
        !isNil(newParams.skuId)
      ) {
        newParams.skuId = newParams.skuId.value;
      }

      deleteParamsKeyAndValue(newParams, 'resourceId', ['']);
      deleteParamsKeyAndValue(newParams, 'remark', ['']);

      return newParams;
    },
    [deleteParamsKeyAndValue],
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'input',
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
          initialValue: billNo,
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
          maxTagCount: 'responsive',
          mode: 'multiple',
          params: {
            enable: true,
          },
        },
        formItemProps: {
          label: '调出仓库',
          name: 'outWarehouseIdList',
        },
      },
      {
        type: 'warehouseTableSelect',
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          params: {
            enable: true,
            permission: false,
          },
        },
        formItemProps: {
          label: '调入仓库',
          name: 'inWarehouseIdList',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: billStatusListOptions,
        },
        formItemProps: {
          label: '单据状态',
          name: 'billStatusList',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          maxTagCount: 'responsive',
          options: [
            { label: '待入库', value: 1 },
            { label: '待云仓处理', value: 2 },
            { label: '推送失败', value: 3 },
            { label: '部分入库', value: 4 },
            { label: '全部入库', value: 5 },
            { label: '超额入库', value: 6 },
            { label: '已取消', value: 7 },
          ],
        },
        formItemProps: {
          label: '入库状态',
          name: 'inStatusList',
        },
      },
      {
        key: 'salesManId',
        type: 'staffTableSelect',
        fieldProps: {
          placeholder: '请选择业务员',
        },
        formItemProps: {
          label: '业务员',
          name: 'salesManId',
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
          label: '单据备注',
          name: 'remark',
        },
      },
    ];
  }, [billNo]);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<TransferBillList>[] = [
      {
        width: 'billNo',
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        render: (value, record) => {
          const { id } = record;
          return (
            <Typography.Link
              authId={{
                authId: '2167',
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
        title: '单据日期',
        dataIndex: 'billDateTime',
        key: 'billDateTime',
      },
      {
        title: '调出仓库',
        dataIndex: 'outWarehouseName',
        key: 'outWarehouseName',
      },
      {
        title: '调入仓库',
        dataIndex: 'inWarehouseName',
        key: 'inWarehouseName',
      },
      {
        title: '单据状态',
        dataIndex: 'billStatusText',
        key: 'billStatusText',
        render: (value: string, record) => {
          const { billStatus } = record;
          return <Tag color={TagColor[billStatus]}>{value}</Tag>;
        },
      },
      {
        title: '入库状态',
        dataIndex: 'inStatusText',
        key: 'inStatusText',
      },

      {
        width: 'billNo',
        title: '外部单号',
        key: 'outExtOriginalId',
        dataIndex: 'outExtOriginalId',
        render: (_, record) => {
          const { inExtOriginalId, outExtOriginalId } = record;
          if (inExtOriginalId || outExtOriginalId) {
            return (
              <span>
                {inExtOriginalId}
                {inExtOriginalId && outExtOriginalId ? ',' : null}
                {outExtOriginalId}
              </span>
            );
          }
          return '-';
        },
      },
      {
        title: '业务员',
        key: 'salesManName',
        dataIndex: 'salesManName',
      },
      {
        title: '部门',
        key: 'departmentName',
        dataIndex: 'departmentName',
      },
      {
        width: 'remark',
        title: '单据备注',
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
                    authId="2160"
                    receiptType={BillTypeEnum.调拨出库单}
                    beforeCheckRequestParams={{
                      id: record.id,
                      checkType: CheckType.编辑,
                    }}
                    id={record.id}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                  />
                ),
                authId: '2160',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <Link
                    authId={{
                      authId: '2156',
                      authType: 'hidden',
                    }}
                    onClick={() => {
                      Modal.confirm({
                        title: '提示',
                        content:
                          '确定从云仓撤回单据？撤回后，单据不能再进行操作',
                        onOk: async () => {
                          const res = await transferBillCancel({
                            id: record.id,
                          });
                          if (res.success && res.data) {
                            reloadTable();
                            msgSuccess('取消成功');
                          }
                        },
                      });
                    }}
                  >
                    取消
                  </Link>
                ),
                key: 'cancel',
                show:
                  record.billStatus === OrderStatus['待云仓处理'] ||
                  record.inStatus === DocumentStatus['云仓处理中'],
              },
              {
                label: (
                  <DeleteReceipt
                    authId="2161"
                    receiptType={BillTypeEnum.调拨出库单}
                    id={record.id}
                    tableRef={tableRef}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                    deleteRequest={billTransferBillDelete}
                  />
                ),
                authId: '2161',
                key: 'del',
                show: !(
                  record.billStatus === OrderStatus['待云仓处理'] ||
                  record.inStatus === DocumentStatus['云仓处理中']
                ),
              },
              {
                label: (
                  <Link
                    authId={{
                      authId: '2155',
                      authType: 'hidden',
                    }}
                    onClick={async () => {
                      const res = await transferBillPushCloudWarehouse({
                        id: record.id,
                      });
                      if (res.success && res.data) {
                        reloadTable();
                      }
                    }}
                  >
                    推送云仓入库
                  </Link>
                ),
                key: 'pushToCloud',
                show: record.inStatus === DocumentStatus['推送失败'],
              },
            ]}
          />
        ),
      },
    ];

    return columns;
  }, [
    linkToInWarehouseDetail,
    transferBillCancel,
    transferBillPushCloudWarehouse,
    reloadTable,
  ]);

  return {
    billNo,
    tableRef,
    selectedRow,
    reloadTable,
    searchColumns,
    tableColumns,
    onRowClick,
    transferBillCancel,
    transferBillPushCloudWarehouse,
    batchDeletePurchaseBill,
    beforeListData,
    beforeSearchData,
  };
};
