import { OrderDetails as AfterSaleOrderDetail } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { srcChannelListOptions } from '@/pages/order/constants';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import {
  getBusinessDataByBillData,
  getSourceDataByBillData,
} from '@/utils/bill';
import {
  ColumnWidth,
  Flex,
  QuestionCircleOutlined,
  Space,
  SysTooltip,
  Tag,
  Tooltip,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { QueryFormListItem } from '@slt/biz-ui';
import {
  anonStatementQueryTag,
  basicAnonBrandList,
  basicBrandListTenantBrand,
  basicQueryShopList,
  statementQueryTag,
  type BasicTagVO,
  type GoodsReceivableWithDetailVO,
} from '@slt/services';
import {
  BillBusinessType,
  PLACEHOLDER,
  SupplierType,
  TenantQueryNamePrintingType,
  type BillTypeDataValue,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useMemo } from 'react';
import {
  ContainReceiverInfoValue,
  StatementInfoTypeEnum,
  StatementTypeEnum,
  type StatementInfoType,
} from '../types';
import {
  GOOD_PAID_COLUMN_TIP,
  GOOD_PAYABLE_COLUMN_TIP,
  GOOD_RECEIVABLE_COLUMN_TIP,
  GOOD_RECEIVED_COLUMN_TIP,
  GOOD_RETURN_TOTAL_WEIGHT_COLUMN_TIP,
  GOOD_RETURN_WEIGHT_COLUMN_TIP,
} from '../utils/constants';
import { getTagByGoodsType } from '@/utils/tags';
import { formatStatementTags } from '../utils/formatData';
import SaleReturnBillListCell from '@/pages/saleStatistics/components/SaleReturnBillListCell';
import { useOpenTaxRate } from '@/store/system';
import { useProductTag } from './useProductTag';

const { Link, Text } = Typography;

type UseGoodReturnDetailColumnsOptions = {
  billId: string;
  tenantId?: string;
  type: StatementTypeEnum;
  businessTypes: CommonSelectEnumString[];
  sourceTypes: CommonSelectEnumString[];
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  setSourceTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  billTypeOptions?: BillTypeDataValue[];
  handleToBillDetail: (record: GoodsReceivableWithDetailVO) => void;
  handleToReturnBillDetail: (record: GoodsReceivableWithDetailVO) => void;
  /** 对账单信息类型：1、详情，2、分享 */
  infoType: StatementInfoType;
  containReceiverInfo: number | undefined;
  handleToBillList: (receiveBillNo: string, billNo?: string) => void;
};

export const useGoodReturnDetailColumns = (
  options: UseGoodReturnDetailColumnsOptions,
) => {
  const {
    billId,
    tenantId,
    type,
    businessTypes,
    sourceTypes,
    setBusinessTypes,
    setSourceTypes,
    billTypeOptions,
    handleToBillDetail,
    handleToReturnBillDetail,
    infoType,
    containReceiverInfo,
    handleToBillList,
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
          label: '单据编号',
          name: 'billNoList',
        },
        fieldProps: {
          showConfig: false,
        },
      },
      {
        type: 'collection',
        fieldProps: {
          nameOptions: [
            {
              formItemProps: {
                label: '原始订单号',
                name: 'resourcePlatformBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
            {
              formItemProps: {
                label: '内部订单号',
                name: 'resourceBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
            {
              formItemProps: {
                label: '线上交易单号',
                name: 'resourceOnlineBillNoList',
              },
              fieldProps: {
                allowClear: true,
                showConfig: false,
              },
              type: 'batchInput',
            },
          ],
        },
      },
      {
        type: 'batchInput',
        formItemProps: {
          label: '外部单号',
          name: 'extOriginalIdList',
        },
        fieldProps: {
          showConfig: false,
        },
      },
      // 客户对账单才需要店铺
      ...(isClientDetailInfo
        ? [
            {
              type: 'batchInput',
              fieldProps: {
                showConfig: true,
              },
              formItemProps: {
                label: '费用单号',
                name: 'expenseBillNoList',
              },
            },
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

            const sourceTypes = getSourceDataByBillData(
              keys,
              billTypeOptions,
              'sourceTypes',
            );

            setBusinessTypes(businessTypes);
            setSourceTypes(sourceTypes);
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
      {
        key: 'sourceTypeList',
        type: 'select',
        formItemProps: { label: '单据来源', name: 'sourceTypeList' },
        fieldProps: {
          placeholder: '请先选择单据类型',
          options: sourceTypes,
        },
      },
      {
        key: 'srcChannelList',
        type: 'select',
        fieldProps: {
          options: srcChannelListOptions,
          allowClear: true,
          placeholder: '请选择',
          mode: 'multiple',
          fieldNames: { label: 'key', value: 'value' },
        },
        formItemProps: {
          label: '订单来源',
          name: 'srcChannelList',
        },
      },
      {
        type: 'batchInput',
        formItemProps: {
          label: '商品编码',
          name: 'goodsCodeList',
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
          label: '商品名称',
          name: 'goodsName',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '规格名称',
          name: 'skuName',
        },
      },
      ...(infoType === StatementInfoTypeEnum.详情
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
                request:
                  infoType === StatementInfoTypeEnum.详情
                    ? basicBrandListTenantBrand
                    : basicAnonBrandList,
                fieldNames: { label: 'brandName', value: 'id' },
                params: {
                  tenantId:
                    infoType === StatementInfoTypeEnum.详情
                      ? undefined
                      : tenantId,
                },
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
                options: productTagOptions,
                fieldNames: { label: 'tagName', value: 'id' },
                filterOption: (input: string, option: BasicTagVO) => {
                  return (option?.tagName ?? '')
                    .toLowerCase()
                    .includes(input.toLowerCase());
                },
              },
            },
          ]
        : []),
      {
        type: 'apiSelect',
        formItemProps: {
          label: '对账标签',
          name: 'includeTagList',
        },
        fieldProps: {
          mode: 'multiple',
          request: isDetailInfo ? statementQueryTag : anonStatementQueryTag,
          params: isDetailInfo ? undefined : { statementId: billId },
          transformData: formatStatementTags,
          fieldNames: { label: 'tagName', value: 'tagName' },
          allowClear: true,
          searchKey: 'tagName',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
      },
      {
        type: 'input',
        formItemProps: {
          label: '明细备注',
          name: 'detailRemark',
        },
      },
    ],
    [
      isClientDetailInfo,
      isDetailInfo,
      billTypeOptions,
      businessTypes,
      sourceTypes,
      infoType,
      tenantId,
      billId,
      isClient,
      setBusinessTypes,
      setSourceTypes,
      productTagOptions,
    ],
  );

  const columns: TableColumnType<GoodsReceivableWithDetailVO>[] = useMemo(
    () => [
      {
        width: ColumnWidth.Time,
        title: '对账标签',
        key: 'statementTag',
        dataIndex: 'statementTag',
        render: (value: string, record) => {
          const { synergyExceptionStatus } = record;
          if (!value && !synergyExceptionStatus) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          const AbnormalTag =
            synergyExceptionStatus === 1 ? <Tag color="red">差异</Tag> : null;

          const tags = value ? value.split(',') : [];
          return (
            <Space wrap>
              {tags?.map((item) => {
                return <Tag key={item}>{item}</Tag>;
              })}
              {AbnormalTag}
            </Space>
          );
        },
      },
      {
        width: ColumnWidth.Time,
        title: '单据日期',
        dataIndex: 'billDateTime',
        key: 'billDateTime',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: '单据编号',
        dataIndex: 'billNo',
        key: 'billNo',
        sort: true,
        render: (value: string, record) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (!isDetailInfo) {
            return <Text>{value}</Text>;
          }
          return (
            <Link onClick={() => handleToBillDetail(record)} copyable>
              {value}
            </Link>
          );
        },
        batchCopy: isDetailInfo ? true : false,
      },
      {
        width: ColumnWidth.BillNo,
        title: '外部单号',
        dataIndex: 'extOriginalId',
        key: 'extOriginalId',
      },
      {
        width: ColumnWidth.Common,
        title: '单据类型',
        dataIndex: 'billTypeName',
        key: 'billTypeName',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '业务类型',
        dataIndex: 'businessName',
        key: 'businessName',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '店铺',
        dataIndex: 'shopName',
        key: 'shopName',
      },
      {
        width: ColumnWidth.Action,
        title: '线上交易单号',
        dataIndex: 'resourceOnlineBillNo',
        key: 'resourceOnlineBillNo',
        batchCopy: isDetailInfo,
        rowCopy: isDetailInfo,
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: '内部订单号',
        dataIndex: 'resourceBillNo',
        key: 'resourceBillNo',
        sort: true,
        render: (value: string) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (!isDetailInfo) {
            return <Text>{value}</Text>;
          }
          return <OrderDetails saleOrderId={value} text={value} copyable />;
        },
        batchCopy: isDetailInfo,
      },
      {
        width: ColumnWidth.Action,
        title: '原始订单号',
        dataIndex: 'resourcePlatformBillNo',
        key: 'resourcePlatformBillNo',
        batchCopy: isDetailInfo,
        rowCopy: isDetailInfo,
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '订单来源',
        dataIndex: 'srcChannelDesc',
        key: 'srcChannelDesc',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: '关联售后订单号',
        dataIndex: 'relatedAfterOrderNo',
        key: 'relatedAfterOrderNo',
        render: (value: string) => {
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }
          if (!isDetailInfo) {
            return <Text>{value}</Text>;
          }
          return (
            <AfterSaleOrderDetail saleOrderId={value} text={value} copyable />
          );
        },
        batchCopy: isDetailInfo,
      },
      {
        width: ColumnWidth.Action,
        title: '关联销售退货单号',
        dataIndex: 'relatedAfterSaleNo',
        key: 'relatedAfterSaleNo',
        render: (value: string, record) => {
          const { returnBillNoDTOS = [] } = record;
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          if (!isDetailInfo) {
            const billNos = returnBillNoDTOS.map((item) => item.returnBillNo);
            return (
              <Text ellipsis={{ tooltip: billNos.join(',') }}>
                {billNos.map((no, i, arr) => (
                  <Text key={no}>
                    {no}
                    {i < arr.length - 1 ? (
                      <span className="px-xxs">;</span>
                    ) : null}
                  </Text>
                ))}
              </Text>
            );
          }

          const data = returnBillNoDTOS.map((item) => ({
            saleReturnBillNo: item.returnBillNo,
            saleReturnBillId: item.returnBillId,
          }));

          return <SaleReturnBillListCell value={data} copyable />;
        },
        batchCopy: isDetailInfo,
      },
      {
        width: ColumnWidth.Remark,
        title: '单据备注',
        dataIndex: 'remark',
        key: 'remark',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '单据来源',
        dataIndex: 'sourceTypeDesc',
        key: 'sourceTypeDesc',
        sort: true,
      },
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
        width: ColumnWidth.Common,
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
        width: ColumnWidth.Common,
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
              title: '标准售价',
              dataIndex: 'standardPrice',
              key: 'standardPrice',
            },
            {
              width: ColumnWidth.Number,
              title: '最低售价',
              dataIndex: 'lowestPrice',
              key: 'lowestPrice',
            },
            {
              width: ColumnWidth.Number,
              title: '固定成本价',
              dataIndex: 'fixedCostPrice',
              key: 'fixedCostPrice',
            },
          ]
        : []),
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
              key: 'supplierName',
              dataIndex: 'supplierName',
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: '重量',
        dataIndex: 'goodsWeight',
        key: 'goodsWeight',
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip title={GOOD_RETURN_WEIGHT_COLUMN_TIP}>
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: '商品总重量（kg）',
        dataIndex: 'goodsTotalWeight',
        key: 'goodsTotalWeight',
        titleRender: (text) => {
          return (
            <Flex align="center">
              <Text className="mr-xs">{text}</Text>
              <Tooltip title={GOOD_RETURN_TOTAL_WEIGHT_COLUMN_TIP}>
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Number,
        title: '数量',
        dataIndex: 'totalQuantity',
        key: 'totalQuantity',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: '折扣',
        dataIndex: 'discount',
        key: 'discount',
      },
      {
        width: ColumnWidth.Number,
        title: '单价',
        dataIndex: 'unitPrice',
        key: 'unitPrice',
      },
      {
        width: ColumnWidth.Number,
        title: '商品总价',
        dataIndex: 'totalAmount',
        key: 'totalAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '运费收入' : '运费成本',
        dataIndex: 'freightAmount',
        key: 'freightAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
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
                    ? GOOD_RECEIVABLE_COLUMN_TIP
                    : GOOD_PAYABLE_COLUMN_TIP
                }
              >
                <QuestionCircleOutlined />
              </Tooltip>
            </Flex>
          );
        },
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '已收金额' : '已付金额',
        dataIndex: 'receivedAmount',
        key: 'receivedAmount',
        sort: true,
      },
      {
        width: ColumnWidth.Action,
        title: isClient ? '收款单号' : '付款单号',
        dataIndex: 'receiveBillNo',
        key: 'receiveBillNo',
        render: (value: string, record) => {
          const { billNo } = record;
          if (!value) {
            return <Text>{PLACEHOLDER}</Text>;
          }

          const billNos = value.split(',');
          return billNos.map((receiveBillNo, index) => {
            if (!isDetailInfo) {
              return (
                <Text key={index}>
                  <Text>{receiveBillNo}</Text>
                  {index !== billNos.length - 1 ? <Text>；</Text> : null}
                </Text>
              );
            }
            return (
              <Link key={index}>
                <Link onClick={() => handleToBillList(receiveBillNo, billNo)}>
                  {receiveBillNo}
                </Link>
                {index !== billNos.length - 1 ? <Text>；</Text> : null}
              </Link>
            );
          });
        },
      },
      {
        width: ColumnWidth.Number,
        title: isClient ? '待收金额' : '待付金额',
        dataIndex: 'arrearsAmount',
        key: 'arrearsAmount',
        sort: true,
      },
      // 客户对账单详情才展示销售收入
      ...(isClientDetailInfo && openTaxRate
        ? [
            {
              width: ColumnWidth.Number,
              title: '销售收入',
              key: 'taxTotalAmount',
              titleRender: () => (
                <SysTooltip title="销售收入取折后不含税金额">
                  销售收入
                </SysTooltip>
              ),
            },
          ]
        : []),
      ...(isClientDetailInfo
        ? [
            {
              width: ColumnWidth.Number,
              title: '成本单价',
              dataIndex: 'stockCostAmount',
              key: 'stockCostAmount',
            },
            {
              width: ColumnWidth.Number,
              title: isClient ? '销售成本' : '采购成本',
              dataIndex: 'stockTotalAmount',
              key: 'stockTotalAmount',
            },
            {
              width: ColumnWidth.Number,
              title: '费用分摊',
              dataIndex: 'shareAmount',
              key: 'shareAmount',
            },
            {
              width: ColumnWidth.Number,
              title: '所属费用单',
              dataIndex: 'expenseBillNo',
              key: 'expenseBillNo',
            },
            {
              width: ColumnWidth.Number,
              title: isClient ? '销售毛利' : '采购毛利',
              dataIndex: 'netProfitAmount',
              key: 'netProfitAmount',
              titleRender: () => (
                <SysTooltip
                  title={
                    isClient
                      ? `销售毛利=${openTaxRate ? '销售收入' : '商品总价'}-销售成本-费用分摊`
                      : ''
                  }
                >
                  {isClient ? '销售毛利' : '采购毛利'}
                </SysTooltip>
              ),
            },
            {
              width: ColumnWidth.Number,
              title: '毛利率（%）',
              dataIndex: 'netProfitRate',
              key: 'netProfitRate',
            },
          ]
        : []),
      {
        width: ColumnWidth.Remark,
        title: '明细备注',
        key: 'detailRemark',
        dataIndex: 'detailRemark',
        sort: true,
      },
      ...(containReceiverInfo === ContainReceiverInfoValue.包含收货信息 ||
      isDetailInfo
        ? [
            {
              width: ColumnWidth.Common,
              title: '收货人姓名',
              dataIndex: 'consigneeName',
              key: 'consigneeName',
              sort: true,
            },
            {
              width: ColumnWidth.Phone,
              title: '收货人手机号',
              dataIndex: 'consigneePhone',
              key: 'consigneePhone',
              sort: true,
            },
            {
              width: ColumnWidth.Phone,
              title: '收货人电话',
              dataIndex: 'consigneeTelephone',
              key: 'consigneeTelephone',
              sort: true,
            },
            {
              width: ColumnWidth.Action,
              title: '收货人地址',
              dataIndex: 'consigneeDetailAllAddress',
              key: 'consigneeDetailAllAddress',
              sort: true,
            },
          ]
        : []),
      {
        width: ColumnWidth.Action,
        title: '物流单号',
        dataIndex: 'logisticsNo',
        key: 'logisticsNo',
        sort: true,
      },
      {
        width: ColumnWidth.Common,
        title: '物流公司',
        dataIndex: 'logisticsCompanyName',
        key: 'logisticsCompanyName',
      },
      {
        width: ColumnWidth.Common,
        title: '业务员',
        dataIndex: 'salesManName',
        key: 'salesManName',
      },
      {
        width: ColumnWidth.Common,
        title: '部门',
        dataIndex: 'departmentName',
        key: 'departmentName',
      },
    ],
    [
      isDetailInfo,
      isClientDetailInfo,
      isClient,
      openTaxRate,
      containReceiverInfo,
      handleToBillDetail,
      handleToBillList,
    ],
  );

  return {
    searchColumns,
    columns,
  } as const;
};
