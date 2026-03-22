import type { TableColumnType } from '@slt/base-ui';
import { type BizTableRef, type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { BillPurchasePageQueryDTO, TransferBillList } from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
  DistributionTypeEnum,
  GoodsCombineType,
  TagColor,
  enumToOptions,
} from '@slt/utils';

import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

import { TableOperationGroup, Tag, Typography } from '@slt/base-ui';

import {
  billTransferBillBatchDelete,
  billTransferBillCheckDeleteOrUpdate,
  billTransferBillDelete,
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
import { CheckType } from './type';

const { Link } = Typography;

type InventoryCheckProps = {
  linkToInWarehouseDetail: (id: string) => void;
};

export const useInventoryAllotIn = (props: InventoryCheckProps) => {
  const { linkToInWarehouseDetail } = props;
  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  const { openTab } = useOpenTab();

  const params = useTabSearchParams();
  const billNo = params.get('billNo') || undefined;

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

  const goInventoryPage = useCallback(
    (transferOutBillNo: string) => {
      openTab(routerMap.inventoryAllotOut.route, {
        search: { transferOutBillNo },
      });
    },
    [openTab],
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
        businessType: BillBusinessType.调拨单入库,
        billType: BillTypeEnum.调拨入库单,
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
          label: '入库仓库',
          name: 'inWarehouseIdList',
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
          label: '出库仓库',
          name: 'outWarehouseIdList',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          options: enumToOptions(CommonBillStatusType),
        },
        formItemProps: {
          label: '单据状态',
          name: 'billStatusList',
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
          label: '关联单号',
          name: 'transferOutBillNo',
        },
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
                authId: '2166',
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
        width: 'billNo',
        title: '关联单号',
        dataIndex: 'transferOutBillNo',
        key: 'transferOutBillNo',

        render: (_, record) => {
          const transferOutBillNo = record?.transferOutBillNo;
          return !isNil(transferOutBillNo) ? (
            <Link
              authId={{
                authId: '2157',
                authType: 'text',
              }}
              onClick={() => {
                goInventoryPage(transferOutBillNo);
              }}
            >
              {record.transferOutBillNo}
            </Link>
          ) : (
            '-'
          );
        },
      },

      {
        width: 'billNo',
        title: '外部单号',
        key: 'inExtOriginalId',
        dataIndex: 'inExtOriginalId',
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
        title: '创建来源',
        key: 'createTypeText',
        dataIndex: 'createTypeText',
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
                    authId="2153"
                    receiptType={BillTypeEnum.调拨入库单}
                    beforeCheckRequestParams={{
                      id: record.id,
                      checkType: CheckType.编辑,
                    }}
                    id={record.id}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                  />
                ),
                authId: '2153',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <DeleteReceipt
                    authId="2154"
                    receiptType={BillTypeEnum.调拨入库单}
                    id={record.id}
                    tableRef={tableRef}
                    beforeCheckRequest={billTransferBillCheckDeleteOrUpdate}
                    deleteRequest={billTransferBillDelete}
                  />
                ),
                authId: '2154',
                key: 'del',
                show: true,
              },
            ]}
          />
        ),
      },
    ];

    return columns;
  }, [goInventoryPage, linkToInWarehouseDetail]);

  return {
    billNo,
    tableRef,
    selectedRow,
    reloadTable,
    searchColumns,
    tableColumns,
    onRowClick,
    batchDeletePurchaseBill,
    beforeListData,
    beforeSearchData,
  };
};
