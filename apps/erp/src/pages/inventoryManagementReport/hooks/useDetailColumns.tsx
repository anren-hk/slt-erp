import { ColumnWidth } from '@slt/base-ui';
import type { BizTableColumnType, QueryFormListItem } from '@slt/biz-ui';
import { GoodsSkuDistributionType } from '@/components/biz';
import {
  inventoryBusinessChangeBillTypeList,
  inventoryBusinessChangeBusinessTypeList,
  type StockInventoryReportPageQueryDTO,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import dayjs from 'dayjs';
import { enumToOptions, WarehouseTypeEnum } from '@slt/utils';
import { CategoryTreeTypeEnum } from '@/constants/common';

const tableColumns: BizTableColumnType<StockInventoryReportPageQueryDTO>[] = [
  {
    width: ColumnWidth.Action,
    title: '商品名称',
    key: 'goodsSpuName',
  },
  {
    width: ColumnWidth.Action,
    title: '商品编码',
    key: 'goodsSpuNo',
  },
  {
    width: ColumnWidth.Action,
    title: '规格名称',
    key: 'goodsSkuName',
  },
  {
    width: ColumnWidth.Action,
    title: '规格编码',
    key: 'goodsSkuNo',
  },
  {
    width: ColumnWidth.Action,
    title: '仓库名称',
    key: 'warehouseName',
  },
  {
    title: '单据类型',
    key: 'billTypeName',
  },
  {
    title: '单据日期',
    key: 'billDateTime',
  },
  {
    title: '单据编号',
    key: 'billNo',
  },
  {
    title: '此前库存余量',
    key: 'beforeStock',
  },
  {
    title: '此前库存余额',
    key: 'beforeStockBalance',
  },
  {
    title: '出入库数量',
    key: 'stockNum',
  },
  {
    title: '成本单价',
    key: 'cost',
  },
  {
    title: '出入库金额',
    key: 'stockAmount',
  },
  {
    title: '库存余量',
    key: 'afterStock',
  },
  {
    title: '库存余额',
    key: 'afterStockBalance',
  },
];

export const useDetailColumns = () => {
  const { data: billTypeListOption } = useQuery(
    inventoryBusinessChangeBillTypeList(),
  );
  const { data: businessTypeListOption } = useQuery(
    inventoryBusinessChangeBusinessTypeList(),
  );

  const searchColumns: QueryFormListItem[] = [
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
      type: 'warehouseSelect',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
        labelInValue: true,
        fieldNames: {
          label: 'label',
          value: 'value',
        },
      },
      formItemProps: {
        label: '仓库',
        name: 'warehouseIdList',
      },
    },
    {
      type: 'goodsTableSelect',
      key: 'skuId',
      fieldProps: {
        showDisabled: true,
        multiple: false,
        labelInValue: true,
        acceptGoodsTabs: [GoodsSkuDistributionType['商品']],
      },
      formItemProps: {
        label: '商品',
        name: 'skuId',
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

  return {
    searchColumns,
    tableColumns,
  };
};
