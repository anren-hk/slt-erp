import {
  CombinedGoodsModal,
  InputMore,
  TextItemEdit,
  type IOption,
} from '@/components/biz';
import {
  Avatar,
  Flex,
  Form,
  GoodsImage,
  inputNumberProps,
  msgWarn,
  Tag,
  Typography,
  Input,
  type EditableTableProps,
  type FormInstance,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { mobileWithExtRegexp, enumTransformArray } from '@slt/base-utils';
import { AreaCompact, type AddressCascaderRef } from '@slt/biz-ui';
import type {
  AfterSaleOrderCreateUpdateDetailRequest,
  AfterSaleOrderCreateUpdateRequest,
  AfterSaleOrderDetailDTO,
  AfterSaleAttachmentDetailGroupVO,
  UpdateAfterSaleRemarkAndAttachmentParam,
} from '@slt/services';
import {
  AfterSaleViewModeEnum,
  omsAfterSaleStrategyRefundReasonList,
  basicWarehouseSelectInputMore,
  basicFinanceProjectSelectInput,
} from '@slt/services';
import {
  AfterSalesBusinessType,
  CreateBusinessType,
  enumToOptions,
  maxInputDecimal,
  ReverseOrderBillBusinessMapping,
} from '@slt/utils';
import { useCallback, useEffect, useMemo, type Ref } from 'react';
import { AddGoodsSkuFromOrderModal } from '../../components/selectOrderOrGoods';
import {
  getIsOnlineOrder,
  OrderBillBusinessTypeMap,
  ReceiverInfoSelectOptions,
} from '../../constants';
import { AfterSalesBusinessTypeColor } from '../../types';
import type { AfterSaleFormType } from '../../types';
import { AfterSaleRemarkAttachment } from '../../components/supplierDistributionAttachment';
import { maxInputInt } from '@slt/utils';
import { useMutation, useQuery } from '@slt/net-query';
import { AfterSaleOrderExchangeGoods } from '../components/selectGoodsTrigger';
import { VirtualDeliveryTag } from '@/components/base';
import { createCostAuthColumn } from '@/utils/globalAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
export const useGoodsInfoColumns = (props: {
  onSelectGoods?: (v: AfterSaleOrderCreateUpdateDetailRequest[]) => void;
  form: FormInstance<AfterSaleFormType>;
  removeGoods: (ids: string[]) => void;
  dataSource: AfterSaleOrderCreateUpdateDetailRequest[];
  setFormValuesCb: (v: AfterSaleFormType) => void;
  formValues?: AfterSaleFormType;
  addressCascaderRef: React.RefObject<AddressCascaderRef>;
  handleChangeRefundAmount: (
    record: AfterSaleOrderCreateUpdateDetailRequest,
    index: number,
    changeAmount: number,
  ) => void;
  myAndSupplierDistributionRemark?: AfterSaleAttachmentDetailGroupVO;
  handleAfterSaleRemarkAttachment?:
    | ((
        v: Partial<UpdateAfterSaleRemarkAndAttachmentParam>,
        flag?: AfterSaleViewModeEnum,
      ) => void)
    | undefined;
  setIsCloudWarehouse?: React.Dispatch<React.SetStateAction<boolean>>;
  onSelectedGoods: (list?: CommonRecord[]) => void;
  receiverInfo: string;
}) => {
  const {
    form,
    onSelectGoods,
    removeGoods,
    dataSource,
    setFormValuesCb,
    formValues,
    addressCascaderRef,
    handleChangeRefundAmount,
    myAndSupplierDistributionRemark,
    handleAfterSaleRemarkAttachment,
    setIsCloudWarehouse,
    onSelectedGoods,
    receiverInfo,
  } = props;
  const afterSaleType = Form.useWatch('afterSaleType', form);
  const saleOrderId = Form.useWatch('saleOrderId', form);

  const createBusinessType = useMemo(
    () => ReverseOrderBillBusinessMapping[formValues?.businessType || 1],
    [formValues?.businessType],
  );
  const { mutate: getWarehouseSelect } = useMutation(
    basicWarehouseSelectInputMore,
  );
  const { data: OtherIncomeData } = useQuery(
    basicFinanceProjectSelectInput({
      projectType: 1,
    }),
  );
  const { data: OtherCostData } = useQuery(
    basicFinanceProjectSelectInput({
      projectType: 2,
    }),
  );
  //获取默认的收入项目和费用项目
  const getDefaultIncomeAndCost = useCallback(() => {
    const OtherIncomeDefault = OtherIncomeData?.find(
      (el) => el.key === '其它收入',
    ) as IOption;
    const OtherCostDefault = OtherCostData?.find(
      (el) => el.key === '赔付',
    ) as IOption;
    const { buyerCompensateProjectId, sellerCompensateProjectId } =
      form.getFieldsValue();
    if (
      OtherCostDefault &&
      !sellerCompensateProjectId &&
      afterSaleType === AfterSalesBusinessType.退款
    ) {
      form?.setFieldValue('sellerCompensateProjectId', {
        ...OtherCostDefault,
        value: OtherCostDefault.value,
      });
    }
    if (
      OtherIncomeDefault &&
      (AfterSalesBusinessType.退货 ||
        afterSaleType === AfterSalesBusinessType.拒收退货) &&
      !buyerCompensateProjectId
    ) {
      form?.setFieldValue('buyerCompensateProjectId', {
        ...OtherIncomeDefault,
        value: OtherIncomeDefault?.value,
      });
    }
  }, [OtherIncomeData, OtherCostData, form, afterSaleType]);
  useEffect(() => {
    getDefaultIncomeAndCost();
  }, [getDefaultIncomeAndCost]);
  const validateReceiverInfo = useCallback(
    (_rule: any, _value: any, callback: (v?: string) => void) => {
      const {
        receiverName,
        receiverMobile,
        deliveryAddress: address,
      } = form.getFieldsValue();
      if (
        (receiverName || receiverMobile || address) &&
        (!receiverName || !receiverMobile || !address)
      ) {
        callback('请补充完整收件人信息');
      } else {
        callback();
      }
    },
    [],
  );

  const getOrderAddBaseInfoConfigs = useMemo(() => {
    return [
      {
        key: 'saleOrderId',
        formItemProps: {
          label: '内部订单号',
          name: 'saleOrderId',
          className: 'mb-sm',
          rules: [{ required: true, message: '请选择订单' }],
        },
        renderFormItem: () => (
          <InputMore
            modalContent={() => (
              <AddGoodsSkuFromOrderModal
                title="选择订单"
                onSelectedBillsChange={async (v) => {
                  if (!v.length) {
                    msgWarn('请选择订单');
                    return;
                  }

                  const {
                    id,
                    warehouseId,
                    warehouseName,
                    logisticsName,
                    logisticsId,
                    logisticsNo,
                    ...rest
                  } = v[0];
                  if (formValues?.saleOrderId !== id) {
                    form?.resetFields();
                    getDefaultIncomeAndCost();
                  }

                  form?.setFieldsValue({
                    saleOrderId: id,
                    afterSaleType: afterSaleType || 1,
                    refundWarehouseId: warehouseId,
                    refundWarehouseName: warehouseName,
                    ...(afterSaleType === AfterSalesBusinessType.退款
                      ? {
                          returnLogisticsName: logisticsName
                            ? {
                                label: logisticsName,
                                value: logisticsName,
                              }
                            : undefined,
                          returnLogisticsNo: logisticsNo,
                        }
                      : {}),
                    ...rest,
                  });
                  setFormValuesCb({
                    saleOrderId: v[0]?.id || '',
                    afterSaleType: afterSaleType || 1,
                    ...v[0],
                  } as AfterSaleFormType);
                  const resData = await getWarehouseSelect({
                    permission: false,
                  });
                  if (
                    resData.success &&
                    resData.data &&
                    Array.isArray(resData.data.tableList)
                  ) {
                    const warehouseInfo = resData.data.tableList.find(
                      (el) => el.value === warehouseId,
                    );
                    if (warehouseInfo?.cloudWarehouseDockingId) {
                      setIsCloudWarehouse?.(true);
                    } else {
                      setIsCloudWarehouse?.(false);
                    }
                  }
                }}
                onSelectedGoodsChange={(v) => onSelectGoods?.(v)}
                mainTableOptions={{
                  show: true,
                  defaultCheckedKeys: saleOrderId ? [saleOrderId] : [],
                  rowSelectionType: 'radio',
                }}
                subTableOptions={{
                  show: true,
                  defaultCheckedKeys: dataSource?.map(
                    (el: AfterSaleOrderCreateUpdateDetailRequest) => el.id,
                  ),
                  rowSelectionType: 'checkbox',
                }}
                trigger={
                  <Flex
                    align="center"
                    justify="center"
                    className="h-full w-full"
                  >
                    ...
                  </Flex>
                }
              />
            )}
          />
        ),
      },
      {
        key: 'extOriginalId',
        type: 'plainText',
        formItemProps: {
          label: '线上交易单号',
          name: 'extOriginalId',
        },
      },
      {
        key: 'shopName',
        formItemProps: {
          label: '店铺',
          name: 'shopName',
        },
        renderFormItem: () => {
          return (
            <Flex gap={4}>
              {formValues?.shopLogoUrl ? (
                <Avatar
                  size={20}
                  src={<img src={formValues?.shopLogoUrl || ''} alt="" />}
                />
              ) : null}

              <span>{formValues?.shopName || '-'}</span>
            </Flex>
          );
        },
      },
      {
        key: 'logisticsName',
        type: 'plainText',
        formItemProps: {
          label: '物流公司',
          name: 'logisticsName',
        },
      },
      {
        key: 'logisticsNo',
        type: 'plainText',
        formItemProps: {
          label: '物流单号',
          name: 'logisticsNo',
        },
      },
      {
        key: 'businessType',
        formItemProps: {
          label: '业务类型',
          name: 'businessType',
        },
        renderFormItem: () => {
          const { businessType } = form.getFieldsValue();
          return (
            <>
              {enumToOptions(OrderBillBusinessTypeMap).find(
                (el) => el?.value === businessType,
              )?.label || '-'}
            </>
          );
        },
      },
      {
        type: 'plainText',
        formItemProps: {
          label: '供应商',
          name: 'supplierName',
        },
      },
      {
        type: 'plainText',
        formItemProps: {
          label: '分销商',
          name: 'distributorName',
        },
      },
      {
        type: 'plainText',
        formItemProps: {
          label: '付款时间',
          name: 'payTime',
        },
      },
      {
        key: 'afterSaleType',
        type: 'radio',
        colProps: { span: 16 },
        formItemProps: {
          label: '售后类型',
          name: 'afterSaleType',
          rules: [{ required: true, message: '请选择售后类型' }],
        },
        fieldProps: {
          optionType: 'button',
          options: enumToOptions(AfterSalesBusinessType),
        },
      },
    ];
  }, [
    form,
    afterSaleType,
    saleOrderId,
    formValues?.shopLogoUrl,
    formValues?.shopName,
    onSelectGoods,
    dataSource,
    setFormValuesCb,
    setIsCloudWarehouse,
    formValues?.saleOrderId,
    getWarehouseSelect,
    getDefaultIncomeAndCost,
  ]);

  const { costVisible } = useCostAuthContext();

  const getColumns = useCallback(() => {
    const basicColumns: EditableTableProps<AfterSaleOrderCreateUpdateDetailRequest>['columns'] =
      [
        {
          title: '商品名称',
          dataIndex: 'goodsName',
          key: 'goodsName',
          valueType: 'plainText',
          width: 160,
          render: (record) => {
            return (
              <Flex>
                {record?.virtualDelivery ? (
                  <VirtualDeliveryTag className="mr-xxs" />
                ) : null}
                {record?.combine ? (
                  <CombinedGoodsModal id={record?.goodsId || ''} />
                ) : null}
                {record?.giftFlag ? (
                  <Tag className="mr-xxs" color="#FA8C16">
                    赠
                  </Tag>
                ) : null}
                <Typography.Text ellipsis>{record?.goodsName}</Typography.Text>
              </Flex>
            );
          },
        },
        {
          title: '图片',
          dataIndex: 'goodsPic',
          key: 'goodsPic',
          width: 60,
          renderFormItem: (record) => {
            return (
              <GoodsImage
                preview={false}
                width={24}
                height={24}
                src={record?.goodsPic || ''}
                className="!rounded-lg !border-none"
              />
            );
          },
        },
        {
          title: '商品编码',
          key: 'goodsCode',
          dataIndex: 'goodsCode',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '规格编码',
          key: 'skuCode',
          dataIndex: 'skuCode',
          valueType: 'plainText',
          width: 120,
          render: (record) => {
            return (
              <AfterSaleOrderExchangeGoods
                afterSaleType={afterSaleType}
                record={record}
                onSelectedGoods={onSelectedGoods}
                businessType={formValues?.businessType}
                qiMenSupplierFlag={formValues?.qiMenSupplierFlag}
              />
            );
          },
        },
        {
          title: '规格',
          key: 'skuName',
          dataIndex: 'skuName',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: 'ISBN',
          key: 'isbn',
          dataIndex: 'isbn',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '出版社',
          key: 'publisherName',
          dataIndex: 'publisherName',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '定价',
          key: 'pricingPrice',
          dataIndex: 'pricingPrice',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '品牌',
          key: 'brandName',
          dataIndex: 'brandName',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '类型',
          key: 'afterSaleType',
          dataIndex: 'afterSaleType',
          width: 120,
          render: (record) => {
            const { afterSaleType } = record || {};
            return (
              <Tag
                color={
                  AfterSalesBusinessTypeColor[
                    afterSaleType as AfterSalesBusinessType
                  ]
                }
              >
                {
                  enumToOptions(AfterSalesBusinessType).find(
                    (el) => el?.value === afterSaleType,
                  )?.label
                }
              </Tag>
            );
          },
        },
        {
          title: '下单数量',
          key: 'goodsNum',
          dataIndex: 'goodsNum',
          valueType: 'plainText',
          fieldProps: {
            min: 0,
          },
          width: 120,
        },
        {
          title: '售后单价',
          key: 'price',
          dataIndex: 'price',
          valueType: 'plainText',
          fieldProps: {
            min: 0,
          },
          width: 120,
        },
      ];
    const actionColumns: EditableTableProps<AfterSaleOrderCreateUpdateDetailRequest>['columns'] =
      [
        {
          title: '操作',
          key: 'action',
          width: 80,
          fixed: 'right',
          render: (record) => (
            <Typography.Link onClick={() => removeGoods([record.id])}>
              删除
            </Typography.Link>
          ),
        },
      ];
    if (
      afterSaleType === AfterSalesBusinessType.退货 ||
      afterSaleType === AfterSalesBusinessType.拒收退货
    ) {
      return [
        ...basicColumns,
        {
          title: '退货数量',
          key: 'applyNum',
          dataIndex: 'applyNum',
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 0,
          },
          formItemProps: {
            rules: [
              {
                required: true,
                message: '请输入退货数量',
              },
            ],
            rulesWithRecord: (record: CommonRecord) => {
              return [
                {
                  validator: (_: any, value: number) => {
                    //如果有这个字段且等于系统预设最大值则不校验
                    if (record?.canReturnNum === maxInputInt) {
                      if (value > maxInputInt) {
                        return Promise.reject(
                          new Error(`申请数量不能大于${maxInputInt}`),
                        );
                      }
                      return Promise.resolve();
                    }

                    if (value < 0) {
                      return Promise.reject(new Error('申请数量不能小于0'));
                    }
                    return Promise.resolve();
                  },
                },
              ];
            },
          },
          width: 120,
        },
        {
          title: '退货金额',
          key: 'amount',
          dataIndex: 'amount',
          valueType: 'inputNumberPrice',
          editable:
            createBusinessType === CreateBusinessType.普通 ||
            createBusinessType === CreateBusinessType.分销,
          formItemProps: {
            rules: [
              {
                required: true,
                message: '请输入退货金额',
              },
            ],
          },
          fieldProps: {
            min: 0,
            max: maxInputDecimal,
          },
          width: 120,
        },
        {
          title: '销售金额',
          key: 'totalAmount',
          dataIndex: 'totalAmount',
          valueType: 'plainText',
          width: 80,
        },
        createCostAuthColumn(
          {
            title: '采购金额',
            key: 'purchaseAmount',
            dataIndex: 'purchaseAmount',
            valueType: 'plainText',
            width: 120,
          },
          costVisible,
        ),
        ...actionColumns,
      ];
    }
    if (afterSaleType === AfterSalesBusinessType.换货) {
      return [
        ...basicColumns,
        {
          title: '退换数量',
          key: 'applyNum',
          dataIndex: 'applyNum',
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 0,
          },
          formItemProps: {
            rules: [
              {
                required: true,
                message: '请输入退换数量',
              },
            ],
            rulesWithRecord: (record: CommonRecord) => {
              return [
                {
                  validator: (_: any, value: number) => {
                    if (value < 0) {
                      return Promise.reject(new Error('申请数量不能小于0'));
                    }
                    return Promise.resolve();
                  },
                },
              ];
            },
          },
          width: 130,
        },
        {
          title: '退换金额',
          key: 'amount',
          dataIndex: 'amount',
          valueType: 'inputNumberPrice',
          editable:
            createBusinessType === CreateBusinessType.普通 ||
            createBusinessType === CreateBusinessType.分销,
          width: 120,
          fieldProps: {
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            rules: [
              {
                required: true,
                message: '请输入退换金额',
              },
            ],
          },
        },
        {
          title: '销售金额',
          key: 'totalAmount',
          dataIndex: 'totalAmount',
          valueType: 'plainText',
          width: 80,
        },
        createCostAuthColumn(
          {
            title: '采购金额',
            key: 'purchaseAmount',
            dataIndex: 'purchaseAmount',
            valueType: 'plainText',
            width: 120,
          },
          costVisible,
        ),
        ...actionColumns,
      ];
    }
    if (afterSaleType === AfterSalesBusinessType.补发) {
      return [
        ...basicColumns,
        {
          title: '补发数量',
          key: 'applyNum',
          dataIndex: 'applyNum',
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 0,
          },
          formItemProps: {
            rules: [{ required: true, message: '请输入补发数量' }],
          },
          width: 120,
        },
        {
          title: '补发金额',
          key: 'amount',
          dataIndex: 'amount',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '销售金额',
          key: 'totalAmount',
          dataIndex: 'totalAmount',
          valueType: 'plainText',
          width: 80,
        },
        ...actionColumns,
      ];
    }
    if (afterSaleType === AfterSalesBusinessType.退款) {
      return [
        ...basicColumns,
        {
          title: '退款数量',
          key: 'applyNum',
          dataIndex: 'applyNum',
          valueType: 'inputNumberInt',
          fieldProps: {
            min: 0,
          },
          formItemProps: {
            rules: [{ required: true, message: '请输入退款数量' }],
            rulesWithRecord: (record: CommonRecord) => {
              return [
                {
                  validator: (_: any, value: number) => {
                    if (value < 0) {
                      return Promise.reject(new Error('申请数量不能小于0'));
                    }
                    return Promise.resolve();
                  },
                },
              ];
            },
          },
          width: 120,
        },
        {
          title: '退款金额',
          key: 'amount',
          dataIndex: 'amount',
          valueType: 'inputNumberPrice',
          width: 120,
          formItemProps: {
            rules: [{ required: true, message: '请输入退款金额' }],
          },
          fieldProps: {
            min: 0,
            max: maxInputDecimal,
          },
        },
        {
          title: '销售单价',
          key: 'salePrice',
          valueType: 'plainText',
          width: 'number',
        },
        {
          title: '销售金额',
          key: 'totalAmount',
          dataIndex: 'totalAmount',
          valueType: 'plainText',
          width: 80,
        },
        ...actionColumns,
      ];
    }
    return [basicColumns];
  }, [
    afterSaleType,
    onSelectedGoods,
    formValues?.businessType,
    removeGoods,
    costVisible,
    createBusinessType,
    formValues?.qiMenSupplierFlag,
  ]);

  const getOrderAddOthersConfigs = useMemo(() => {
    return [
      {
        key: 'returnLogisticsName',
        type: 'returnLogisticsCompanySelect',
        fieldProps: {
          labelInValue: true,
          fieldNames: {
            label: 'logisticsName',
            value: 'logisticsName',
            key: 'logisticsName',
          },
          // 优化弹窗内下拉定位，防止页面抖动
          getPopupContainer: (trigger: HTMLElement) =>
            trigger.parentElement || document.body,
          dropdownStyle: {
            zIndex: 1050,
          },
        },
        formItemProps: {
          label: '退货物流公司',
          name: 'returnLogisticsName',
          rules: [
            afterSaleType === AfterSalesBusinessType.退款
              ? { required: false }
              : { required: true, message: '请选择退货物流公司' },
          ],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'afterSaleType',
          showCondition: [
            {
              fieldKey: 'afterSaleType',
              fieldValue: [
                AfterSalesBusinessType['退货'],
                AfterSalesBusinessType['拒收退货'],
                AfterSalesBusinessType['退款'],
                AfterSalesBusinessType['换货'],
              ],
            },
          ],
        },
      },
      {
        key: 'returnLogisticsNo',
        type: 'input',
        formItemProps: {
          label: '退货物流单号',
          name: 'returnLogisticsNo',
          rules:
            afterSaleType === AfterSalesBusinessType.退款
              ? []
              : [{ required: true, message: '请输入退货物流单号' }],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'afterSaleType',
          showCondition: [
            {
              fieldKey: 'afterSaleType',
              fieldValue: [
                AfterSalesBusinessType['退货'],
                AfterSalesBusinessType['拒收退货'],
                AfterSalesBusinessType['退款'],
                AfterSalesBusinessType['换货'],
              ],
            },
          ],
        },
      },
      {
        key: 'refundReason',
        type: 'apiSelect',
        fieldProps: {
          allowClear: false,
          labelInValue: true,
          request: omsAfterSaleStrategyRefundReasonList,
          fieldNames: {
            label: 'value',
            value: 'value',
          },
          // 优化弹窗内下拉定位，防止页面抖动
          getPopupContainer: (trigger: HTMLElement) =>
            trigger.parentElement || document.body,
          dropdownStyle: {
            zIndex: 1050, // 确保下拉框在弹窗之上
          },
        },
        formItemProps: {
          label: '售后原因',
          name: 'refundReason',
          rules: [{ required: true, message: '请选择售后原因' }],
        },
      },
      {
        key: 'refundWarehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          allowClear: true,
          labelInValue: false,
          fieldNames: {
            label: 'label',
            value: 'value',
          },
          params: {
            permission: false,
            enable: true,
          },
          // 优化弹窗内下拉定位，防止页面抖动
          getPopupContainer: (trigger: HTMLElement) =>
            trigger.parentElement || document.body,
          dropdownStyle: {
            zIndex: 1050,
          },
          onChange: (_v: any, option: any) => {
            setIsCloudWarehouse?.(
              option?.cloudWarehouseDockingId ? true : false,
            );
          },
        },
        formItemProps: {
          label: '退货仓库',
          name: 'refundWarehouseId',
          rules: [
            {
              required: afterSaleType !== AfterSalesBusinessType.退款,
              message: '请选择退货仓库',
            },
          ],
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'afterSaleType',
          showCondition: [
            {
              fieldKey: 'afterSaleType',
              fieldValue: [
                AfterSalesBusinessType['退货'],
                AfterSalesBusinessType['拒收退货'],
                AfterSalesBusinessType['换货'],
                AfterSalesBusinessType['退款'],
              ],
            },
          ],
        },
      },
      ...(receiverInfo === ReceiverInfoSelectOptions.使用新收件人信息
        ? [
            {
              key: 'receiverName',
              type: 'input',
              fieldProps: {
                maxLength: 50,
              },
              itemUpdateConfig: {
                shouldUpdateKey: 'afterSaleType',
                showCondition: [
                  {
                    fieldKey: 'afterSaleType',
                    fieldValue: [
                      AfterSalesBusinessType['补发'],
                      AfterSalesBusinessType['换货'],
                    ],
                  },
                ],
              },
              formItemProps: {
                label: '收件人姓名',
                name: 'receiverName',
                className: '!mb-xs',
                rules: [{ required: true, message: '请输入收件人姓名' }],
              },
            },
            {
              key: 'receiverMobile',
              type: 'input',
              itemUpdateConfig: {
                shouldUpdateKey: 'afterSaleType',
                showCondition: [
                  {
                    fieldKey: 'afterSaleType',
                    fieldValue: [
                      AfterSalesBusinessType['补发'],
                      AfterSalesBusinessType['换货'],
                    ],
                  },
                ],
              },
              formItemProps: {
                label: '收件人手机',
                name: 'receiverMobile',
                className: '!mb-xs',
                rules: [
                  { required: true, message: '请输入收件人手机' },
                  {
                    pattern: mobileWithExtRegexp,
                    message: '手机号格式不正确',
                  },
                ],
              },
            },
            {
              key: 'address',
              colProps: {
                span: 16,
              },
              formItemProps: {
                label: '收件人地址',
                name: ['deliveryAddress'],
                rules: [
                  { required: true, message: '收件人地址' },
                  () => ({
                    validator(_, value) {
                      //订单地址支持只选到区级
                      return value?.addressId?.length < 3
                        ? Promise.reject(new Error('地址至少选到区级'))
                        : Promise.resolve();
                    },
                  }),
                ],
              },
              itemUpdateConfig: {
                shouldUpdateKey: 'afterSaleType',
                showCondition: [
                  {
                    fieldKey: 'afterSaleType',
                    fieldValue: [
                      AfterSalesBusinessType['补发'],
                      AfterSalesBusinessType['换货'],
                    ],
                  },
                ],
              },
              renderFormItem: () => (
                <AreaCompact
                  addressName={['deliveryAddress', 'addressId']}
                  addressCascaderRef={addressCascaderRef}
                  detailName={['deliveryAddress', 'receiverAddress']}
                  detailNameLen={200}
                  canInputNumberAddress
                  labelInValue
                  addressCascaderProps={{
                    changeOnSelect: true,
                  }}
                />
              ),
            },
          ]
        : []),
      {
        key: 'remark',
        renderFormItem: () => {
          return (
            <AfterSaleRemarkAttachment
              viewMode={AfterSaleViewModeEnum.我的视角}
              onOk={(v) =>
                handleAfterSaleRemarkAttachment?.(
                  v,
                  AfterSaleViewModeEnum.我的视角,
                )
              }
              hasAuth
            />
          );
        },
        formItemProps: {
          label: '售后附件/备注',
          name: 'remark',
        },
      },
      {
        key: 'supplierDistributionRemark',
        renderFormItem: () => {
          return (
            <AfterSaleRemarkAttachment
              viewMode={AfterSaleViewModeEnum.供分视角}
              onOk={(v) =>
                handleAfterSaleRemarkAttachment?.(
                  v,
                  AfterSaleViewModeEnum.供分视角,
                )
              }
              saleOrderId={formValues?.id}
              afterOpen={() => {
                if (formValues?.businessType) {
                  const isOnlineOrder = getIsOnlineOrder(
                    formValues?.businessType,
                    formValues?.qiMenSupplierFlag ?? false,
                    formValues?.rootOrderId !== '-1',
                  );
                  return isOnlineOrder;
                }
                return false;
              }}
              hasAuth
            />
          );
        },
        formItemProps: {
          label: '供分销附件/备注',
          name: 'supplierDistributionRemark',
        },
      },
      {
        key: 'receiverInfo',
        type: 'select',
        formItemProps: {
          label: '收件人信息',
          name: 'receiverInfo',
          initialValue:
            ReceiverInfoSelectOptions.使用原订单收件人信息 as string,
        },
        fieldProps: {
          options: enumTransformArray(ReceiverInfoSelectOptions),
          onChange: (v: ReceiverInfoSelectOptions) => {
            if (v === ReceiverInfoSelectOptions.使用新收件人信息) {
              form?.setFieldsValue({
                receiverName: undefined,
                receiverMobile: undefined,
                deliveryAddress: undefined,
              });
              addressCascaderRef?.current?.onManualTriggerEcho([]);
            }
          },
        },
        itemUpdateConfig: {
          shouldUpdateKey: 'afterSaleType',
          showCondition: [
            {
              fieldKey: 'afterSaleType',
              fieldValue: [
                AfterSalesBusinessType['补发'],
                AfterSalesBusinessType['换货'],
              ],
            },
          ],
        },
      },
    ];
  }, [
    addressCascaderRef,
    afterSaleType,
    formValues?.businessType,
    formValues?.qiMenSupplierFlag,
    formValues?.rootOrderId,
    handleAfterSaleRemarkAttachment,
    formValues?.id,
    setIsCloudWarehouse,
    receiverInfo,
  ]);

  /***金额信息 */
  const getAmountConfigs = useMemo(() => {
    return [
      {
        key: 'refoundAmount',
        type: 'plainText',
        formItemProps: {
          label: '应退金额',
          name: 'refoundAmount',
        },
      },
      ...(afterSaleType === AfterSalesBusinessType['退货'] ||
      afterSaleType === AfterSalesBusinessType['拒收退货']
        ? [
            {
              key: 'buyerCompensateAmount',
              type: 'inputNumber',
              formItemProps: {
                label: '买家应补',
                name: 'buyerCompensateAmount',
              },
              fieldProps: {
                ...inputNumberProps.price,
                min: 0,
                max: maxInputDecimal,
                placeholder: '买家应补',
                labelInValue: true,
              },
            },
            {
              key: 'buyerCompensateProjectId',
              type: 'incomeProjectSelect',
              formItemProps: {
                label: '买家应补收入项目',
                name: 'buyerCompensateProjectId',
                labelCol: {
                  span: 7,
                },
              },
              fieldProps: {
                placeholder: '买家应补收入项目',
                request: basicFinanceProjectSelectInput,
                labelInValue: true,
                allowClear: false,
                params: {
                  projectType: 1,
                  hasSubaccount: false,
                  enable: true,
                  projectNoPrefix: 6003, // 固定传参，只查其他收入合计项目
                },
              },
            },
          ]
        : []),
      ...(afterSaleType === AfterSalesBusinessType['退款']
        ? [
            {
              key: 'sellerCompensateAmount',
              type: 'inputNumber',
              formItemProps: {
                label: '卖家应补费用',
                name: 'sellerCompensateAmount',
              },
              fieldProps: {
                ...inputNumberProps.price,
                min: 0,
                max: maxInputDecimal,
                placeholder: '卖家应补费用',
              },
            },
            {
              key: 'sellerCompensateProjectId',
              type: 'costProjectSelect',
              formItemProps: {
                label: '卖家应补费用项目',
                name: 'sellerCompensateProjectId',
                labelCol: {
                  span: 7,
                },
              },
              fieldProps: {
                placeholder: '请选择',
                allowClear: false,
                labelInValue: true,
                request: basicFinanceProjectSelectInput,
                params: {
                  projectType: 2,
                  hasSubaccount: false,
                  enable: true,
                  projectNoPrefix: 6006, // 固定传参，只查费用合计项目
                },
              },
            },
          ]
        : []),
      {
        key: 'refundPostAmount',
        type: 'inputNumber',
        formItemProps: {
          label: '退运费金额',
          name: 'refundPostAmount',
        },
        fieldProps: {
          ...inputNumberProps.price,
          min: 0,
          max: maxInputDecimal,
          placeholder: '退运费金额',
        },
      },
      {
        key: 'refundActualAmount',
        type: 'plainText',
        fieldProps: {
          value: 0,
        },
        formItemProps: {
          label: '实退金额',
          name: 'refundActualAmount',
          initialValue: 0,
        },
      },
    ];
  }, [afterSaleType]);
  return {
    getColumns,
    getOrderAddBaseInfoConfigs,
    getOrderAddOthersConfigs,
    getAmountConfigs,
  };
};
