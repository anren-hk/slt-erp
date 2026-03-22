import { GoodsSkuDistributionType } from '@/components/biz';
import { CategoryTreeTypeEnum } from '@/constants/common';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { useTabSearchParams } from '@/store/system';
import { Form, type TableColumnType } from '@slt/base-ui';
import { formatDateAndTime, type CommonRecord } from '@slt/base-utils';
import { type QueryFormListItem } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  inventoryBusinessChangeBeforeStock,
  inventoryBusinessChangeBillTypeList,
  inventoryBusinessChangeBusinessTypeList,
  inventoryBusinessChangeListTotal,
  type InventoryBusinessChangeVO,
  type InventoryBusinessStockParams,
  type InventoryChangeBeforeDataDTO,
} from '@slt/services';
import { enumToOptions, WarehouseTypeEnum } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useCallback, useMemo, useState } from 'react';

export const useInventoryWarehouseQueryByActual = () => {
  const [summaryData, setSummaryData] = useState<InventoryBusinessChangeVO>({});
  const [beforeBalanceTotal, setBeforeBalanceTotal] =
    useState<InventoryChangeBeforeDataDTO>({});

  const [form] = Form.useForm<CommonRecord>();

  const searchParams = useTabSearchParams();

  const searchGoodsSkuId = searchParams.get('skuId');
  const searchGoodsSpuName = searchParams.get('goodsSpuName');
  const searchWarehouseId = searchParams.get('warehouseId');
  const searchWarehouseCategoryId = searchParams.get('warehouseCategoryId');
  const searchWarehouseType = searchParams.get('warehouseType');

  const { costVisible } = useCostAuthContext();

  const initialValues = useMemo(() => {
    const last7Days = [
      dayjs().startOf('day').subtract(6, 'd'),
      dayjs().endOf('day'),
    ];
    const values: CommonRecord = {
      billDateTime: last7Days,
      startTime: formatDateAndTime(last7Days[0]),
      endTime: formatDateAndTime(last7Days[1]),
    };
    if (searchWarehouseId) {
      values.warehouseIdList = JSON.parse(
        decodeURIComponent(searchWarehouseId),
      ) as string[];
    }
    if (searchGoodsSkuId) {
      // 商品单选，但传参时为数组格式
      values.skuIdList = [searchGoodsSkuId];
      values.goodsSkuId = {
        label: searchGoodsSpuName ?? '',
        value: searchGoodsSkuId,
      };
    }
    if (searchWarehouseCategoryId) {
      values.warehouseCategoryId = JSON.parse(
        decodeURIComponent(searchWarehouseCategoryId),
      ) as string[];
    }
    if (searchWarehouseType) {
      values.warehouseType = Number(searchWarehouseType);
    }
    return values;
  }, [
    searchWarehouseId,
    searchGoodsSkuId,
    searchGoodsSpuName,
    searchWarehouseCategoryId,
    searchWarehouseType,
  ]);

  const { mutate: getTotal } = useMutation(inventoryBusinessChangeListTotal);
  const { mutate: businessChangeBeforeStock } = useMutation(
    inventoryBusinessChangeBeforeStock,
  );
  const { data: billTypeListOption } = useQuery(
    inventoryBusinessChangeBillTypeList(),
  );
  const { data: businessTypeListOption } = useQuery(
    inventoryBusinessChangeBusinessTypeList(),
  );

  const searchColumns: QueryFormListItem[] = useMemo(() => {
    return [
      {
        type: 'rangePicker',
        fieldProps: {
          needMinDate: true,
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
          showTime: {
            defaultValue: [
              dayjs('00:00:00', 'HH:mm:ss'),
              dayjs('23:59:59', 'HH:mm:ss'),
            ],
          },
        },
        formItemProps: {
          label: '操作时间',
          name: 'billDateTime',
        },
      },
      {
        type: 'select',
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          fieldNames: {
            label: 'key',
            value: 'value',
          },
          options: billTypeListOption,
          filterOption: (
            input: string,
            option: { key: string; value: string },
          ) => {
            // 根据用户输入的值进行过滤，匹配 key
            return option?.key?.toLowerCase()?.includes(input?.toLowerCase());
          },
        },
        formItemProps: {
          label: '单据类型',
          name: 'billTypeList',
        },
      },
      {
        type: 'select',
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          fieldNames: {
            label: 'key',
            value: 'valueList',
          },
          options: businessTypeListOption,
          filterOption: (
            input: string,
            option: { key: string; valueList: string },
          ) => {
            // 根据用户输入的值进行过滤，匹配 key
            return option?.key?.toLowerCase()?.includes(input?.toLowerCase());
          },
        },
        formItemProps: {
          label: '业务类型',
          name: 'businessTypeList',
        },
      },
      {
        key: 'warehouseIdList',
        type: 'warehouseTableSelect',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseIdList',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'goodsSkuNoList',
        fieldProps: {
          showDisabled: true,
          multiple: false,
          labelInValue: true,
          acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
        },
        formItemProps: {
          label: '商品',
          name: 'goodsSkuId',
          rules: [{ required: true, message: '请选择商品' }],
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
        },
      },
      {
        key: 'warehouseType',
        type: 'select',
        formItemProps: {
          label: '仓库类型',
          name: 'warehouseType',
        },
        fieldProps: {
          allowClear: true,
          options: enumToOptions(WarehouseTypeEnum),
        },
      },
      {
        key: 'warehouseCategoryId',
        type: 'merchantCreateCategorySelect',
        formItemProps: {
          label: '仓库分类',
          name: 'warehouseCategoryId',
        },
        fieldProps: {
          title: '仓库分类',
          type: CategoryTreeTypeEnum.Warehouse,
          showUnCategorized: true,
        },
      },
    ];
  }, [billTypeListOption, businessTypeListOption]);

  const tableColumns = useMemo(() => {
    const columns: TableColumnType<InventoryBusinessChangeVO>[] = [
      {
        title: '单据日期',
        dataIndex: 'billDateTime',
        key: 'billDateTime',
        width: 'time',
      },
      {
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        width: 'billNo',
      },
      {
        title: '单据类型',
        dataIndex: 'billTypeName',
        key: 'billTypeName',
      },
      {
        title: '业务类型',
        dataIndex: 'businessTypeName',
        key: 'businessTypeName',
      },
      {
        title: '仓库',
        key: 'warehouseName',
        dataIndex: 'warehouseName',
      },
      {
        title: '出入库数量',
        key: 'currentQty',
        dataIndex: 'currentQty',
        render: (_, record) => {
          const directionDesc = record?.directionDesc ?? '';
          const currentQty = Number(record?.currentQty ?? 0);
          return currentQty === 0 ? 0 : directionDesc + currentQty;
        },
      },
      {
        title: '成本单价',
        key: 'currentCostAmount',
        dataIndex: 'currentCostAmount',
      },
      {
        title: '出入库金额',
        key: 'currentTotalAmount',
        dataIndex: 'currentTotalAmount',
        render: (_, record) => {
          if (isNaN(Number(record?.currentTotalAmount))) {
            return record?.currentTotalAmount;
          }

          const directionDesc = record?.directionDesc ?? '';
          const currentTotalAmount = Number(record?.currentTotalAmount ?? 0);
          return currentTotalAmount === 0
            ? 0
            : directionDesc + currentTotalAmount;
        },
      },
      {
        title: '库存余量',
        key: 'afterQty',
        dataIndex: 'afterQty',
      },
      {
        title: '库存余额',
        key: 'afterTotalAmount',
        dataIndex: 'afterTotalAmount',
      },
    ];

    return columns;
  }, [costVisible]);

  const getInfoData = useCallback(
    async (params: InventoryBusinessStockParams) => {
      const resTotal = await getTotal(params);
      if (resTotal?.success && resTotal?.data) {
        const {
          queryTotalAmount: currentTotalAmount,
          queryTotalQty: currentQty,
        } = resTotal.data;
        setSummaryData({ currentTotalAmount, currentQty });
      }

      const resBeforeStock = await businessChangeBeforeStock(params);
      if (resBeforeStock.message && resBeforeStock.data) {
        setBeforeBalanceTotal(resBeforeStock.data);
      }
    },
    [
      getTotal,
      setSummaryData,
      businessChangeBeforeStock,
      setBeforeBalanceTotal,
    ],
  );

  /**过滤掉里面为null或者undefined的值 */
  const filterNullAndUndefinedByObject = (obj: CommonRecord) => {
    for (const key in obj) {
      if (isNil(obj[key])) {
        delete obj[key];
      }
    }

    return obj;
  };

  /**发送请求前的参数处理 */
  const beforeSearchData = useCallback(
    (params: CommonRecord) => {
      const { goodsSkuId, warehouseIdList, businessTypeList, ...restParams } =
        params;
      const newParams: CommonRecord = { ...restParams };

      if (warehouseIdList) {
        newParams.warehouseIdList = (
          warehouseIdList as Array<string | CommonRecord>
        ).map((v) => (typeof v === 'object' ? v.value : v));
      }

      if (typeof goodsSkuId === 'object' && goodsSkuId?.value) {
        newParams.skuIdList = [goodsSkuId.value];
      }
      if (businessTypeList) {
        newParams.businessTypeList = (businessTypeList as string[]).flatMap(
          (item: string) => item.split(',').map(Number),
        );
      }

      const filterParams = filterNullAndUndefinedByObject(newParams);
      //todo 参数
      getInfoData(filterParams);
      return filterParams;
    },
    [getInfoData],
  );

  return {
    form,
    summaryData,
    initialValues,
    beforeBalanceTotal,
    searchColumns,
    tableColumns,
    beforeSearchData,
  };
};
