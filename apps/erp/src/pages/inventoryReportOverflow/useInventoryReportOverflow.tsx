import { DeleteReceipt, GoodsSkuDistributionType } from '@/components/biz';
import { useOpenTab } from '@/hooks/useOpenTab';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import { useTabSearchParams } from '@/store/system';
import type { TableColumnType } from '@slt/base-ui';
import { TableOperationGroup, Tag, Typography } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { type BizTableRef, type QueryFormListItem } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import type { BillPurchasePageQueryDTO } from '@slt/services';
import {
  iacUserSelectInputMore,
  lossSpillBillBatchDelete,
  lossSpillBillDelete,
  lossSpillBillDeleteCheck,
} from '@slt/services';
import {
  BillBusinessType,
  BillTypeEnum,
  CommonBillStatusType,
  enumToOptions,
  TagColor,
} from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { LossSpillBillDetailListDTO } from './type';

const { Link } = Typography;

type InventoryCheckProps = {
  linkToInWarehouseDetail: (id: string) => void;
};

export const useInventoryReportOverflow = (props: InventoryCheckProps) => {
  const { linkToInWarehouseDetail } = props;

  const [selectedRow, setSelectedRow] = useState<BillPurchasePageQueryDTO>();
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);
  // 数据刷新
  const [refresh, setRefresh] = useState(false);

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
    lossSpillBillBatchDelete,
  );

  const gotoEdit = useCallback(
    (id: string) => {
      openTab(routerMap.inventoryReportOverFlowEdit.route, {
        search: { id },
      });
    },
    [openTab],
  );

  const goInventoryPage = useCallback(
    (resourceBillNo: string) => {
      openTab(routerMap.inventoryCheck.route, {
        search: { resourceBillNo },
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
        businessType: BillBusinessType.报溢单报溢,
        billType: BillTypeEnum.报溢单,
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
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      {
        type: 'select',
        fieldProps: {
          mode: 'multiple',
          options: enumToOptions(CommonBillStatusType),
        },
        formItemProps: {
          label: '状态',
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
          name: 'resourceBillNo',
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
    const columns: TableColumnType<LossSpillBillDetailListDTO>[] = [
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
                authId: '2100',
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
        title: '来源',
        key: 'billCreateTypeText',
        dataIndex: 'billCreateTypeText',
      },
      {
        width: 'billNo',
        title: '关联单号',
        key: 'resourceBillNo',
        dataIndex: 'resourceBillNo',
        render: (_, record) => {
          const resourceBillNo = record?.resourceBillNo;
          return !isNil(resourceBillNo) ? (
            <Link
              onClick={() => {
                goInventoryPage(resourceBillNo);
              }}
            >
              {record.resourceBillNo}
            </Link>
          ) : (
            '-'
          );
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
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_, record) => (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <Link authId="906" onClick={() => gotoEdit(record.id)}>
                    编辑
                  </Link>
                ),
                authId: '906',
                key: 'edit',
                show: true,
              },
              {
                label: (
                  <DeleteReceipt
                    authId="905"
                    receiptType={BillTypeEnum.报溢单}
                    id={record.id}
                    tableRef={tableRef}
                    beforeCheckRequest={lossSpillBillDeleteCheck}
                    deleteRequest={lossSpillBillDelete}
                  />
                ),
                authId: '905',
                key: 'del',
                show: true,
              },
            ]}
          />
        ),
      },
    ];

    return columns;
  }, [gotoEdit, goInventoryPage, linkToInWarehouseDetail]);

  return {
    billNo,
    tableRef,
    selectedRow,
    reloadTable,
    searchColumns,
    tableColumns,
    refresh,
    setRefresh,
    onRowClick,
    batchDeletePurchaseBill,
    beforeListData,
    beforeSearchData,
  };
};
