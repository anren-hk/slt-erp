import type { QueryFormListItem } from '@slt/biz-ui';
import {
  BillBusinessType,
  PLACEHOLDER,
  SupplierType,
  TenantQueryNamePrintingType,
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import {
  StatementInfoTypeEnum,
  StatementTypeEnum,
  type StatementInfoType,
  type StatementType,
} from '../types';
import {
  ColumnWidth,
  Flex,
  QuestionCircleOutlined,
  SysTooltip,
  Tooltip,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import {
  basicAnonBrandList,
  basicBrandListTenantBrand,
  basicQueryShopList,
  type BasicTagVO,
  type GoodsReceivableCollectVO,
} from '@slt/services';
import { useMemo } from 'react';
import {
  GOOD_COLLECT_COLUMN_PAID_TIP,
  GOOD_COLLECT_COLUMN_PAYABLE_TIP,
  GOOD_COLLECT_COLUMN_RECEIVABLE_TIP,
  GOOD_COLLECT_COLUMN_RECEIVED_TIP,
  GOOD_TOTAL_WEIGHT_COLUMN_TIP,
} from '../utils/constants';
import { getBusinessDataByBillData } from '@/utils/bill';
import { getTagByGoodsType } from '@/utils/tags';
import { useProductTag } from './useProductTag';
import { useOpenTaxRate } from '@/store/system';

const { Text } = Typography;

export const useGoodCollectColumns = (options: {
  tenantId?: string;
  type: StatementType;
  infoType: StatementInfoType;
  billTypeOptions: BillTypeDataValue[];
  businessTypes: CommonSelectEnumString[];
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
}) => {
  const {
    tenantId,
    type,
    infoType,
    billTypeOptions,
    businessTypes,
    setBusinessTypes,
  } = options;

  const openTaxRate = useOpenTaxRate();

  const isClient = useMemo(() => type === StatementTypeEnum.客户, [type]);
  const isDetailInfo = useMemo(
    () => infoType === StatementInfoTypeEnum.详情,
    [infoType],
  );
  const isClientDetailInfo = useMemo(
    () => isClient && isDetailInfo,
    [isClient, isDetailInfo],
  );
  const { productTagOptions } = useProductTag({ infoType, tenantId });

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'batchInput',
        formItemProps: {
          label: '商品编码',
          name: 'goodsCodeList',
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
          name: 'skuCodeList',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '规格名称',
          name: 'skuName',
        },
      },
      ...(isDetailInfo
        ? [
            {
              formItemProps: {
                label: '商品品牌',
                name: 'brandIdList',
              },
              key: 'brandIdList',
              type: 'apiSelect',
              fieldProps: {
                allowClear: true,
                mode: 'multiple',
                searchKey: 'brandName',
                request: isDetailInfo
                  ? basicBrandListTenantBrand
                  : basicAnonBrandList,
                params: {
                  tenantId: isDetailInfo ? undefined : tenantId,
                },
                fieldNames: { label: 'brandName', value: 'id' },
              },
            },
            {
              formItemProps: {
                label: '商品标签',
                name: 'productTagIdList',
              },
              key: 'productTagIdList',
              type: 'select',
              fieldProps: {
                placeholder: '请选择商品标签',
                allowClear: true,
                mode: 'multiple',
                fieldNames: { label: 'tagName', value: 'id' },
                options: productTagOptions,
                filterOption: (input: string, option: BasicTagVO) => {
                  return (option?.tagName ?? '')
                    .toLowerCase()
                    .includes(input.toLowerCase());
                },
              },
            },
          ]
        : []),
      // 客户对账单才需要店铺
      ...(isClientDetailInfo
        ? [
            {
              key: 'shopIdList',
              type: 'shopTableSelect',
              formItemProps: {
                label: '店铺',
                name: 'shopIdList',
              },
              fieldProps: {
                searchKey: 'shopName',
                maxTagCount: 'responsive',
                allowClear: true,
                manual: true,
                mode: 'multiple',
              },
            },
          ]
        : []),
      ...(isDetailInfo
        ? [
            {
              key: 'warehouseIdList',
              type: 'warehouseTableSelect',
              formItemProps: {
                label: '仓库',
                name: 'warehouseIdList',
              },
              fieldProps: {
                maxTagCount: 'responsive',
                placeholder: '请选择仓库',
                allowClear: true,
                mode: 'multiple',
                manual: true,
              },
            },
          ]
        : []),
      ...(isClientDetailInfo
        ? [
            {
              key: 'supplierIdList',
              type: 'supplierTableSelect',
              formItemProps: { name: 'supplierIdList', label: '供应商' },
              fieldProps: {
                mode: 'multiple',
                placeholder: '请选择供应商',
              },
            },
          ]
        : []),
      {
        type: 'select',
        key: 'billTypeList',
        formItemProps: {
          label: '单据类型',
          name: 'billTypeList',
        },
        fieldProps: {
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: billTypeOptions,
          onChange: (keys: string[]) => {
            if (!billTypeOptions) {
              return;
            }

            const businessTypes = getBusinessDataByBillData(
              keys,
              billTypeOptions,
              'businessTypes',
              isClient
                ? undefined
                : [
                    {
                      label: '销售出库单',
                      value: [
                        BillBusinessType.销售出库单分销,
                        BillBusinessType.销售出库单代销,
                      ],
                    },
                    {
                      label: '销售退货单',
                      value: [
                        BillBusinessType.销售退货单分销退货,
                        BillBusinessType.销售退货单代销退货,
                      ],
                    },
                  ],
            );
            setBusinessTypes(businessTypes);
          },
        },
      },
      {
        type: 'select',
        key: 'businessTypeList',
        formItemProps: {
          label: '业务类型',
          name: 'businessTypeList',
        },
        fieldProps: {
          placeholder: '请先选择单据类型',
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: businessTypes,
        },
      },
    ],
    [
      billTypeOptions,
      businessTypes,
      tenantId,
      setBusinessTypes,
      isClient,
      isClientDetailInfo,
      isDetailInfo,
      productTagOptions,
    ],
  );

  const columns: TableColumnType<GoodsReceivableCollectVO>[] = useMemo(
    () => [
      {
        width: ColumnWidth.Action,
        title: '商品编码',
        dataIndex: 'goodsNo',
        key: 'goodsNo',
        render: (text: string, record) => {
          if (!isDetailInfo) {
            return <Text>{text || PLACEHOLDER}</Text>;
          }

          const { distributionType, type } = record;
          const TagEle = getTagByGoodsType(type, distributionType);
          return (
            <Text>
              {TagEle}
              <Text>{text || PLACEHOLDER}</Text>
            </Text>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
      },
      {
        width: ColumnWidth.Action,
        title: '规格编码',
        dataIndex: 'skuNo',
        key: 'skuNo',
      },
      {
        width: ColumnWidth.Action,
        title: '规格名称',
        dataIndex: 'skuName',
        key: 'skuName',
      },
      {
        width: ColumnWidth.Number,
        title: '定价',
        dataIndex: 'assignPrice',
        key: 'assignPrice',
      },
      ...(isDetailInfo
        ? [
            {
              width: ColumnWidth.Number,
              title: '商品品牌',
              key: 'brandName',
              dataIndex: 'brandName',
            },
            {
              width: ColumnWidth.Number,
              title: '商品标签',
              dataIndex: 'goodsTagNames',
              key: 'goodsTagNames',
            },
          ]
        : []),
      ...(isClientDetailInfo
        ? [
            {
              width: ColumnWidth.Number,
              title: '供应商商品编号',
              dataIndex: 'supplierGoodsNo',
              key: 'supplierGoodsNo',
            },
            {
              width: ColumnWidth.Number,
              title: '供应商规格编号',
              dataIndex: 'supplierSkuNo',
              key: 'supplierSkuNo',
            },
            {
              width: ColumnWidth.Common,
              title: '供应商',
              dataIndex: 'supplierName',
              key: 'supplierName',
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售出库数量' : '采购入库数量',
        dataIndex: 'outQuantity',
        key: 'outQuantity',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售退货数量' : '采购退货数量',
        dataIndex: 'returnQuantity',
        key: 'returnQuantity',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
      },
      {
        width: ColumnWidth.Number,
        title: '退货率',
        dataIndex: 'returnRate',
        key: 'returnRate',
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
        render: (text) => {
          return <Text ellipsis>{`${text}%`}</Text>;
        },
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '合计销售数量' : '合计采购数量',
        dataIndex: 'totalQuantity',
        key: 'totalQuantity',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#DBF1FD',
          },
        }),
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '销售单价' : '采购单价',
        dataIndex: 'salePrice',
        key: 'salePrice',
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售出库金额' : '采购入库金额',
        dataIndex: 'outAmount',
        key: 'outAmount',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售退货金额' : '采购退货金额',
        dataIndex: 'returnAmount',
        key: 'returnAmount',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '合计销售金额' : '合计采购金额',
        dataIndex: 'totalAmount',
        key: 'totalAmount',
        sort: true,
        onHeaderCell: () => ({
          style: {
            backgroundColor: '#E1E0FE',
          },
        }),
      },
      ...(isClientDetailInfo
        ? [
            {
              width: ColumnWidth.Number,
              title: '成本均价',
              dataIndex: 'costAmount',
              key: 'costAmount',
              onHeaderCell: () => ({
                style: {
                  backgroundColor: '#FBE9CF',
                },
              }),
            },
            {
              width: ColumnWidth.Action,
              title: '销售成本金额',
              dataIndex: 'saleCostAmount',
              key: 'saleCostAmount',
              onHeaderCell: () => ({
                style: {
                  backgroundColor: '#FBE9CF',
                },
              }),
            },
            {
              width: ColumnWidth.Action,
              title: '销售退回成本',
              dataIndex: 'returnCostAmount',
              key: 'returnCostAmount',
              onHeaderCell: () => ({
                style: {
                  backgroundColor: '#FBE9CF',
                },
              }),
            },
            {
              width: ColumnWidth.Action,
              title: '合计销售成本',
              dataIndex: 'totalCostAmount',
              key: 'totalCostAmount',
              onHeaderCell: () => ({
                style: {
                  backgroundColor: '#FBE9CF',
                },
              }),
            },
            ...(openTaxRate
              ? [
                  {
                    width: ColumnWidth.Number,
                    title: '销售收入',
                    key: 'taxTotalAmount',
                    titleRender: () => (
                      <SysTooltip title="销售收入=销售出库收入（折后不含税金额）-销售退货收入（折后不含税金额）">
                        销售收入
                      </SysTooltip>
                    ),
                  },
                ]
              : []),
            {
              width: ColumnWidth.Number,
              title: '费用分摊',
              dataIndex: 'shareAmount',
              key: 'shareAmount',
            },
            {
              width: ColumnWidth.Number,
              title: '销售毛利',
              dataIndex: 'netProfitAmount',
              key: 'netProfitAmount',
              titleRender: () => (
                <SysTooltip
                  title={`销售毛利=${openTaxRate ? '销售收入' : '合计销售金额'}-合计销售成本-费用分摊`}
                >
                  销售毛利
                </SysTooltip>
              ),
            },
            {
              width: ColumnWidth.Action,
              title: '毛利率（%）',
              dataIndex: 'netProfitRate',
              key: 'netProfitRate',
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售出库单数' : '采购入库单数',
        dataIndex: 'outCount',
        key: 'outCount',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '销售退货单数' : '采购退货单数',
        dataIndex: 'returnCount',
        key: 'returnCount',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: '商品总重量（kg）',
        dataIndex: 'goodsWeight',
        key: 'goodsWeight',
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip title={GOOD_TOTAL_WEIGHT_COLUMN_TIP}>
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '商品运费收入' : '商品运费成本',
        dataIndex: 'freightAmount',
        key: 'freightAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '应收金额' : '应付金额',
        dataIndex: 'receivableAmount',
        key: 'receivableAmount',
        sort: true,
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip
                title={
                  isClient
                    ? GOOD_COLLECT_COLUMN_RECEIVABLE_TIP
                    : GOOD_COLLECT_COLUMN_PAYABLE_TIP
                }
              >
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '已收金额' : '已付金额',
        dataIndex: 'receivedAmount',
        key: 'receivedAmount',
        sort: true,
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip
                title={
                  isClient
                    ? GOOD_COLLECT_COLUMN_RECEIVED_TIP
                    : GOOD_COLLECT_COLUMN_PAID_TIP
                }
              >
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '待收金额' : '待付金额',
        dataIndex: 'arrearsAmount',
        key: 'arrearsAmount',
        sort: true,
      },
    ],
    [isClient, isClientDetailInfo, isDetailInfo, openTaxRate],
  );

  return {
    searchColumns,
    columns,
  } as const;
};
