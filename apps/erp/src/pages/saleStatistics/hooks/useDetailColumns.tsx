import { DockingType } from '@/components/biz';
import { useShopList } from '@/hooks/useShopList';
import { srcChannelListOptions } from '@/pages/order/constants';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';
import { OrderDetails as AfterSaleOrderDetail } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/OrderDetails';
import { getBusinessDataByBillData } from '@/utils/bill';
import {
  Flex,
  Form,
  QuestionCircleOutlined,
  SysTooltip,
  Tag,
  Tooltip,
  Typography,
  type NewFormInstance,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useDepartments, type QueryFormListItem } from '@slt/biz-ui';
import { useQuery } from '@slt/net-query';
import {
  billSaleReportSaleEnum,
  purchaseConfigQueryService,
  type RequestSaleReportDetailListData,
  type RequestSaleReportNetProfitAmountListData,
  type ResponseSaleReportDetailListData,
} from '@slt/services';
import {
  BillBusinessType,
  DistributionTypeEnum,
  enumToOptions,
  PLACEHOLDER,
  type CommonSelectEnum,
} from '@slt/utils';
import { useEffect, useMemo, useState } from 'react';
import SaleReturnBillListCell from '../components/SaleReturnBillListCell';
import { useToCombinedGood } from './useToCombinedGood';
import { bomListTips, bomStatisticsTypeTips } from '../constants';
import { BomStatisticsTypeOptions, IsBomOption } from '../types';
import { useOpenTaxRate } from '@/store/system';
import { isNil } from 'lodash-es';

const { Text, Link } = Typography;

type UseDetailColumnsOptions = {
  form: NewFormInstance<CommonRecord>;
  tabSearch?: RequestSaleReportDetailListData;
  searchData?: RequestSaleReportNetProfitAmountListData;
};

export const useDetailColumns = (options: UseDetailColumnsOptions) => {
  const { form, tabSearch, searchData } = options;
  const { data: purchaseData } = useQuery(purchaseConfigQueryService());
  const { data: typesList } = useQuery(billSaleReportSaleEnum());
  const [businessTypes, setBusinessTypes] = useState<
    CommonSelectEnum<BillBusinessType>[]
  >([]);
  const { departmentOptions } = useDepartments();
  const { shopTypeList } = useShopList();
  const { handleToCombinedGood } = useToCombinedGood();

  const bomList = Form.useWatch('bomList', form) as unknown as IsBomOption;

  const hasShowBomInfo = useMemo(() => {
    return (
      (searchData?.bomList?.[0] === IsBomOption.仅组合品 ||
        searchData?.bomList?.[0] === IsBomOption.全部) &&
      searchData?.bomSummaryType === BomStatisticsTypeOptions.拆分为子商品统计
    );
  }, [searchData?.bomList, searchData?.bomSummaryType]);
  const openTaxRate = useOpenTaxRate();

  /**展示对应且已启用的平台*/
  const enableShopTypeList = useMemo(() => {
    return shopTypeList?.filter(
      (item) =>
        item.enable === 1 &&
        [DockingType.Shop, DockingType.ShopSheet].includes(item.dockingType),
    );
  }, [shopTypeList]);

  useEffect(() => {
    if (tabSearch?.billTypeList && typesList) {
      const businessData = getBusinessDataByBillData(
        tabSearch.billTypeList,
        typesList,
      );
      setBusinessTypes(businessData);
    }
  }, [tabSearch?.billTypeList, typesList, tabSearch]);

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        key: 'timeRange',
        formItemProps: {
          label: '时间范围',
          name: 'timeRange',
        },
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择时间范围',
          format: 'YYYY-MM-DD HH:mm:ss',
          allowClear: true,
          showTime: true,
          fieldNames: {
            start: 'billDateTimeStart',
            end: 'billDateTimeEnd',
          },
        },
      },
      {
        type: 'select',
        key: 'bomList',
        settingsConfig: {
          label: '是否组合品',
        },
        formItemProps: {
          label: (
            <Text>
              是否组合品
              <Tooltip
                placement="bottom"
                getPopupContainer={() =>
                  document.querySelector('.sale-detail-statistics-table') ||
                  document.body
                }
                title={bomListTips.map((tip, index) => (
                  <Flex key={index}>{tip}</Flex>
                ))}
              >
                <QuestionCircleOutlined className="ml-xxs cursor-pointer" />
              </Tooltip>
            </Text>
          ),
          name: 'bomList',
        },
        fieldProps: {
          placeholder: '请选择是否组合品',
          options: enumToOptions(IsBomOption),
          onChange: (value: IsBomOption) => {
            if (value === IsBomOption.仅普通商品) {
              form.setFieldValue('bomSummaryType', undefined);
            } else {
              form.setFieldValue(
                'bomSummaryType',
                BomStatisticsTypeOptions.按组合品统计,
              );
            }
          },
        },
      },
      {
        type: 'select',
        key: 'bomSummaryType',
        settingsConfig: {
          label: '组合统计方式',
        },
        formItemProps: {
          label: (
            <Text>
              组合统计方式
              <Tooltip
                placement="bottom"
                getPopupContainer={() =>
                  document.querySelector('.sale-detail-statistics-table') ||
                  document.body
                }
                title={bomStatisticsTypeTips.map((tip, index) => (
                  <Flex key={index}>{tip}</Flex>
                ))}
              >
                <QuestionCircleOutlined className="ml-xxs cursor-pointer" />
              </Tooltip>
            </Text>
          ),
          name: 'bomSummaryType',
        },
        fieldProps: {
          placeholder: '请选择组合统计方式',
          options: enumToOptions(BomStatisticsTypeOptions),
          disabled: Array.isArray(bomList)
            ? bomList.includes(IsBomOption.仅普通商品)
            : bomList === IsBomOption.仅普通商品,
        },
      },
      {
        type: 'batchInput',
        key: 'noList',
        formItemProps: {
          label: '单据编号',
          name: 'noList',
        },
      },
      {
        type: 'collection',
        key: 'resourceSaleOrderNoListCollection',
        settingsConfig: {
          label: '快速查询',
          groupFields: [
            'resourceSaleOrderNoList',
            'detailResourcePlatformBillNoList',
            'resourcePlatformBillNoList',
            'resourceOnlineBillNoList',
            'resourceBillNoList',
            'saleReturnBillNoList',
          ],
        },
        fieldProps: {
          nameOptions: [
            {
              type: 'batchInput',
              value: '内部订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '内部订单号',
                name: 'resourceSaleOrderNoList',
              },
            },
            {
              type: 'batchInput',
              value: '明细原始订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '明细原始订单号',
                name: 'detailResourcePlatformBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '原始订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '原始订单号',
                name: 'resourcePlatformBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '线上交易单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '线上交易单号',
                name: 'resourceOnlineBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '关联售后订单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '关联售后订单号',
                name: 'resourceBillNoList',
              },
            },
            {
              type: 'batchInput',
              value: '关联销售退货单号',
              fieldProps: {
                showConfig: false,
              },
              formItemProps: {
                label: '关联销售退货单号',
                name: 'saleReturnBillNoList',
              },
            },
          ],
        },
      },
      {
        type: 'batchInput',
        key: 'logisticsNoList',
        formItemProps: {
          label: '物流单号',
          name: 'logisticsNoList',
        },
      },
      {
        type: 'batchInput',
        key: 'expenseBillNoList',
        fieldProps: {
          showConfig: true,
        },
        formItemProps: {
          label: '费用单号',
          name: 'expenseBillNoList',
        },
      },
      {
        type: 'localSearchSelect',
        key: 'srcChannelList',
        fieldProps: {
          allowClear: true,
          mode: 'multiple',
          maxTagCount: 1,
          options: srcChannelListOptions,
        },
        formItemProps: {
          label: '订单来源',
          name: 'srcChannelList',
        },
      },
      {
        type: 'select',
        key: 'billTypeList',
        formItemProps: {
          label: '单据类型',
          name: 'billTypeList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: typesList || [],
          onChange: (keys: string[]) => {
            if (!typesList) {
              return;
            }

            const businessTypes = getBusinessDataByBillData(keys, typesList);
            setBusinessTypes(businessTypes);

            const { businessTypeList: businessTypeListValues } =
              form.getFieldsValue();

            // 当单据类型改变时，如果业务类型有选择的数据，需要根据新的单据类型，清除不存在的业务类型
            if (
              !businessTypeListValues ||
              businessTypeListValues.length === 0
            ) {
              return;
            }

            const newBusinessTypeListValues = (
              businessTypeListValues as BillBusinessType[]
            ).filter((item) => {
              return businessTypes.some((type) => type.value === item);
            });
            form.setFieldValue('businessTypeList', newBusinessTypeListValues);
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
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: purchaseData?.printCoordination
            ? businessTypes
            : businessTypes.filter(
                (item) => item.value !== BillBusinessType.出库印刷协同,
              ),
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'skuIdList',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
        },
        formItemProps: {
          label: '包含商品',
          name: 'skuIdList',
        },
      },
      {
        type: 'clientTableSelect',
        key: 'consumerIdList',
        formItemProps: {
          label: '客户名称',
          name: 'consumerIdList',
        },
        fieldProps: {
          allowClear: true,
          labelInValue: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
        },
      },
      {
        type: 'supplierTableSelect',
        key: 'supplierIdList',
        fieldProps: {
          params: {
            permission: false,
          },
          mode: 'multiple',
        },
        formItemProps: {
          label: '供应商',
          name: 'supplierIdList',
        },
      },
      {
        type: 'select',
        key: 'platformTypeList',
        formItemProps: {
          label: '平台',
          name: 'platformTypeList',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: enableShopTypeList,
          fieldNames: {
            label: 'mappingPlatformTypeName',
            value: 'mappingPlatformTypeValue',
          },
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
          maxTagCount: 'responsive',
          allowClear: true,
          labelInValue: true,
          mode: 'multiple',
        },
      },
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
        },
      },
      {
        key: 'salesManIdList',
        type: 'staffTableSelect',
        fieldProps: {
          allowClear: true,
          placeholder: '请选择业务员',
        },
        formItemProps: {
          label: '业务员',
          name: 'salesManIdList',
        },
      },
      {
        type: 'cascader',
        key: 'departmentIdList',
        formItemProps: {
          label: '部门',
          name: 'departmentIdList',
        },
        fieldProps: {
          placeholder: '请选择部门',
          allowClear: true,
          options: departmentOptions,
          changeOnSelect: true,
          fieldNames: { label: 'title', value: 'key' },
        },
      },
    ],
    [
      businessTypes,
      typesList,
      departmentOptions,
      enableShopTypeList,
      form,
      purchaseData?.printCoordination,
      bomList,
    ],
  );

  const tableColumns = useMemo<
    TableColumnType<ResponseSaleReportDetailListData>[]
  >(
    () => [
      {
        width: 'time',
        title: '单据日期',
        key: 'billDateTime',
      },
      {
        title: '单据类型',
        key: 'billTypeName',
      },
      {
        title: '业务类型',
        key: 'businessTypeName',
      },
      {
        width: 'billNo',
        title: '单据编号',
        key: 'billNo',
      },
      {
        width: 'action',
        title: '商品名称',
        key: 'goodsName',
        titleRender: (text) => {
          return (
            <Text title="此明细按照商品最小维度统计，包含了组合品中所含的明细商品，若想查看组合品的明细，请进行筛选">
              {text}
            </Text>
          );
        },
      },
      {
        width: 'action',
        title: '商品编码',
        key: 'goodsCode',
        render: (text: string, record) => {
          if (record.isBom) {
            return (
              <Flex
                align="center"
                onClick={() =>
                  handleToCombinedGood(
                    record.goodsCode,
                    record.distributionType,
                  )
                }
              >
                <Tag color="blue">组合</Tag>
                {record.distributionType ===
                DistributionTypeEnum.Distribution ? (
                  <Tag color="blue">分销</Tag>
                ) : null}
                <Link ellipsis title={text}>
                  {text}
                </Link>
              </Flex>
            );
          }
          return (
            <Flex align="center">
              {record.distributionType === DistributionTypeEnum.Distribution ? (
                <Tag color="blue">分销</Tag>
              ) : null}
              <Text ellipsis title={text}>
                {text}
              </Text>
            </Flex>
          );
        },
      },
      {
        title: '规格名称',
        key: 'skuName',
      },
      {
        title: '规格编码',
        key: 'skuCode',
      },
      {
        width: 'common',
        title: '商家自建分类',
        key: 'categoryName',
      },
      {
        width: 'common',
        title: '商品标签',
        key: 'tagNames',
      },
      {
        width: 'common',
        title: '商品品牌',
        key: 'brandName',
      },
      {
        width: 'number',
        title: '固定成本价',
        key: 'referenceCost',
      },
      {
        width: 'number',
        title: '定价',
        key: 'pricingPrice',
      },
      {
        title: '供应商',
        key: 'supplierName',
      },
      {
        width: 'number',
        title: '商品数量',
        key: 'saleQty',
      },
      {
        width: 'number',
        title: openTaxRate ? '含税单价' : '折前单价',
        key: 'costAmount',
      },
      {
        width: 'number',
        title: openTaxRate ? '含税金额' : '折前金额',
        key: 'totalAmount',
      },
      {
        width: 'number',
        title: '折扣',
        key: 'discount',
      },
      {
        width: 'number',
        title: '优惠分摊金额',
        key: 'discountAmount',
      },
      {
        width: 'number',
        title: openTaxRate ? '折后含税单价' : '折后单价',
        key: 'discountCostAmount',
      },
      {
        width: 'number',
        title: openTaxRate ? '折后含税金额' : '折后金额',
        key: 'discountTotalAmount',
      },
      ...(openTaxRate
        ? ([
            {
              width: 'number',
              title: '税率',
              key: 'tax',
              render: (_: string, record: ResponseSaleReportDetailListData) =>
                record?.isBom || isNil(record?.tax) ? PLACEHOLDER : record.tax,
            },
            {
              width: 'number',
              title: '税额',
              key: 'taxAmount',
            },
            {
              width: 'number',
              title: '折后不含税单价',
              key: 'taxDiscountCostAmount',
            },
            {
              width: 'number',
              title: '折后不含税金额',
              key: 'taxDiscountTotalAmount',
            },
          ] as TableColumnType<ResponseSaleReportDetailListData>[])
        : []),
      {
        width: 'number',
        title: '采购单价',
        key: 'purchaseCostAmount',
      },
      {
        width: 'number',
        title: '采购金额',
        key: 'purchaseTotalAmount',
      },
      ...(openTaxRate
        ? ([
            {
              width: 'number',
              title: '销售收入',
              key: 'saleReceiveAmount',
              titleRender: () => (
                <SysTooltip title="销售收入取折后不含税金额">
                  销售收入
                </SysTooltip>
              ),
            },
          ] as TableColumnType<ResponseSaleReportDetailListData>[])
        : []),
      {
        width: 'number',
        title: '运费收入',
        key: 'freightAmount',
      },
      {
        width: 'number',
        title: '成本单价',
        key: 'saleCost',
      },
      {
        width: 'number',
        title: '销售成本',
        key: 'billCostAmount',
      },
      {
        width: 'number',
        title: '运费成本',
        key: 'freightCostAmount',
      },
      {
        width: 'number',
        title: '费用分摊',
        key: 'shareAmount',
      },
      {
        width: 'billNo',
        title: '所属费用单',
        key: 'expenseBillNo',
      },
      {
        width: 'number',
        title: '销售毛利',
        key: 'netProfitAmount',
        titleRender: () => (
          <SysTooltip
            title={`销售毛利=${openTaxRate ? '销售收入' : '折后金额'}+运费收入-销售成本-运费成本-费用分摊`}
          >
            销售毛利
          </SysTooltip>
        ),
      },
      {
        width: 'number',
        title: '毛利率（%）',
        key: 'netProfitRate',
        titleRender: (text) => {
          return <Text title="毛利率=销售毛利/折后金额X100%">{text}</Text>;
        },
      },
      {
        title: '客户',
        key: 'consumerName',
      },
      {
        title: '平台',
        key: 'platformName',
      },
      {
        title: '店铺',
        key: 'shopName',
      },
      {
        width: 'billNo',
        title: '线上交易单号',
        key: 'resourceOnlineBillNo',
      },
      {
        width: 'billNo',
        title: '内部订单号',
        key: 'resourceSaleOrderNo',
        render: (value: string) => {
          return value ? (
            <OrderDetails saleOrderId={value} text={value} copyable />
          ) : null;
        },
      },
      {
        width: 'billNo',
        title: '原始订单号',
        key: 'resourcePlatformBillNo',
      },
      {
        width: 'billNo',
        title: '明细原始订单号',
        key: 'detailResourcePlatformBillNo',
      },
      {
        title: '订单来源',
        key: 'srcChannelDesc',
      },
      {
        width: 'billNo',
        title: '关联售后订单号',
        key: 'resourceBillNoList',
        render: (value: string[]) => {
          if (!value || value.length === 0) {
            return null;
          }

          const saleOrderId = value.join(',');
          return (
            <AfterSaleOrderDetail
              saleOrderId={saleOrderId}
              text={saleOrderId}
              copyable
            />
          );
        },
      },
      {
        width: 'billNo',
        title: '关联销售退货单号',
        key: 'saleReturnBillList',
        render: (
          value: ResponseSaleReportDetailListData['saleReturnBillList'],
        ) => <SaleReturnBillListCell value={value} />,
      },
      {
        title: '仓库',
        key: 'warehouseName',
      },
      {
        title: '业务员',
        key: 'salesManName',
      },
      {
        title: '部门',
        key: 'departmentName',
      },
      {
        width: 'action',
        title: '物流公司',
        key: 'logisticsCompanyName',
      },
      {
        width: 'action',
        title: '物流单号',
        key: 'logisticsNo',
      },
      ...(hasShowBomInfo
        ? ([
            {
              width: 'common',
              title: '是否自组合品拆分',
              key: 'fromBomSplit',
              render: (value: number) => {
                if (isNil(value)) {
                  return PLACEHOLDER;
                }
                return value ? '是' : '否';
              },
            },
            {
              width: 'common',
              title: '组合编码',
              key: 'bomSkuCode',
            },
            {
              width: 'common',
              title: '组合名称',
              key: 'bomSkuName',
            },
          ] as TableColumnType<ResponseSaleReportDetailListData>[])
        : []),
    ],
    [handleToCombinedGood, hasShowBomInfo, openTaxRate],
  );

  return {
    searchColumns,
    tableColumns,
    setBusinessTypes,
  } as const;
};
