import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  GoodsImage,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import {
  TableDeleteConfirm,
  OperationLogModal,
  type BizTableRef,
  type QueryFormListItem,
  GoodsCodeWithTag,
  CustomerNameWithTag,
} from '@slt/biz-ui';
import type { RefObject } from 'react';
import type { NetQueryDataType } from '@slt/net-query';
import { routerMap } from '@/router/routerMap';
import { PLACEHOLDER, SystemLogType } from '@slt/utils';
import {
  basicDistributorPriceConfigEnumGoodsSource,
  bossBookPublisherSelectInput,
  type BasicSpecialPriceListDTO,
} from '@slt/services';
import { goodsSourceOptions } from '../constant';
import { AddSpecialPrice } from './components/addSpecialPrice/AddSpecialPrice';
import type { GoodsSkuDistributionType } from '@/components/biz';
import { createCostAuthColumn } from '@/utils/globalAuth';

export const getColumns = ({
  tableRef,
  batchDeleteSpecialPrice,
  costVisible,
}: {
  tableRef: RefObject<BizTableRef<BasicSpecialPriceListDTO>>;
  batchDeleteSpecialPrice: (data: {
    ids: string;
  }) => Promise<NetQueryDataType<any>>;
  costVisible: boolean;
}): TableColumnType<BasicSpecialPriceListDTO>[] => {
  return [
    {
      width: ColumnWidth.Remark,
      title: '客户编码',
      dataIndex: 'distributionNo',
      key: 'distributionNo',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '客户名称',
      dataIndex: 'distributionName',
      key: 'distributionName',
      sort: true,
      render: (text: string, record) => {
        return (
          <CustomerNameWithTag
            distributionSource={record?.distributionSource}
            text={text}
            isBillSynergy={record?.billSynergy}
          />
        );
      },
    },
    {
      width: ColumnWidth.Remark,
      title: '图片',
      dataIndex: 'picUrl',
      key: 'picUrl',
      render: (val: string) => {
        return val ? <GoodsImage size="small" src={val} /> : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '商品来源',
      dataIndex: 'goodsSourceType',
      key: 'goodsSourceType',
      sort: true,
      ellipsis: false,
      render: (text: number) => {
        return (
          goodsSourceOptions.find(
            (option) =>
              option.value === (String(text) as GoodsSkuDistributionType),
          )?.label || ''
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '商品编码',
      dataIndex: 'goodsNo',
      key: 'goodsNo',
      sort: true,
      ellipsis: false,
      render: (text: string, record) => {
        const { type, distributionType } = record;
        return (
          <GoodsCodeWithTag
            text={text}
            distributionType={distributionType}
            combineType={type}
          />
        );
      },
    },
    {
      width: ColumnWidth.Action,
      title: '商品名称',
      dataIndex: 'goodsName',
      key: 'goodsName',
      sort: true,
    },
    {
      width: ColumnWidth.Remark,
      title: '规格编码',
      dataIndex: 'skuNo',
      key: 'skuNo',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '规格名称',
      dataIndex: 'skuName',
      key: 'skuName',
      sort: true,
    },
    createCostAuthColumn(
      {
        width: ColumnWidth.Action,
        title: '特殊价',
        dataIndex: 'specialPrice',
        key: 'specialPrice',
        sort: true,
      },
      costVisible,
    ),
    {
      width: ColumnWidth.Action,
      title: '特殊折扣',
      dataIndex: 'specialDiscount',
      key: 'specialDiscount',
      sort: true,
    },
    {
      title: '供应商',
      key: 'supplierNames',
      sort: true,
      render: (_, { supplierNames }) => {
        if (supplierNames?.length) {
          return (
            <TypographyV2.Text>{supplierNames.join(',')}</TypographyV2.Text>
          );
        }
        return PLACEHOLDER;
      },
    },
    {
      title: 'ISBN',
      key: 'isbn',
      sort: true,
      batchCopy: true,
      render: (value) =>
        value ? (
          <TypographyV2.Text copyable>{value}</TypographyV2.Text>
        ) : (
          PLACEHOLDER
        ),
    },
    {
      title: '图书名称',
      key: 'bookName',
      sort: true,
    },
    {
      title: '出版社',
      key: 'publisherName',
      sort: true,
    },
    {
      title: '作者',
      key: 'author',
      sort: true,
    },
    {
      title: '定价',
      key: 'pricingPrice',
      sort: true,
    },
    {
      title: '标准售价',
      key: 'standardPrice',
      width: 120,
      sort: true,
    },
    {
      title: '最低售价',
      key: 'lowestPrice',
      width: 120,
      sort: true,
    },
    createCostAuthColumn(
      {
        title: '固定成本价',
        key: 'referenceCost',
        width: 120,
        sort: true,
      },
      costVisible,
    ),
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      width: ColumnWidth.Action,
      render: (_, record) => {
        return (
          <TableOperationGroup
            operationList={[
              {
                key: 'edit',
                label: (
                  <AddSpecialPrice
                    tableRef={tableRef}
                    record={record}
                    isEdit
                    triggerRender={(showModal) => (
                      <Typography.Link onClick={showModal}>
                        编辑
                      </Typography.Link>
                    )}
                  />
                ),
                authId: '149',
                show: true,
              },
              {
                key: 'delete',
                label: (
                  <TableDeleteConfirm
                    content="是否确认删除该数据？"
                    batchResult={false}
                    onConfirm={() => {
                      return batchDeleteSpecialPrice({ ids: record.id });
                    }}
                    reload={() => {
                      tableRef.current?.reload();
                    }}
                  />
                ),
                authId: '150',
                show: true,
              },
              {
                label: (
                  <OperationLogModal
                    id={record.id}
                    operateModule={routerMap.distributionPrice.name}
                    searchSource={SystemLogType.ERP}
                    extraParams={{
                      needGlobalCostPermission: true,
                    }}
                    tableId="1742376226"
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

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '客户名称',
        name: 'distributionName',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '商品编码',
        name: 'goodsNoList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '商品名称',
        name: 'goodsName',
      },
    },
    {
      type: 'batchInput',
      formItemProps: {
        label: '规格编码',
        name: 'goodsSkuNoList',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '规格名称',
        name: 'goodsSkuName',
      },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '商品来源',
        name: 'goodsSourceTypeList',
      },
      fieldProps: {
        maxTagCount: 'responsive',
        fieldNames: { label: 'label', value: 'value' },
        request: basicDistributorPriceConfigEnumGoodsSource,
      },
    },
    {
      key: 'supplierIdList',
      type: 'supplierSelect',
      fieldProps: {
        allowClear: true,
        mode: 'multiple',
      },
      formItemProps: {
        label: '供应商',
        name: 'supplierIdList',
      },
    },
    {
      formItemProps: {
        label: 'ISBN',
        name: 'isbns',
      },
      key: 'isbns',
      type: 'batchInput',
      fieldProps: {
        placeholder: '请输入ISBN',
        allowClear: true,
      },
    },
    {
      formItemProps: {
        label: '图书名称',
        name: 'bookName',
      },
      key: 'bookName',
      type: 'input',
      fieldProps: {
        placeholder: '请输入图书名称',
        allowClear: true,
      },
    },
    {
      type: 'apiSelect',
      formItemProps: {
        label: '出版社',
        name: 'publisherIdList',
      },
      fieldProps: {
        placeholder: '请选择出版社',
        allowClear: true,
        mode: 'multiple',
        request: bossBookPublisherSelectInput,
      },
    },
  ];
};
