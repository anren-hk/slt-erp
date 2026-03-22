import { FlagRadioGroup, TextItemEdit } from '@/components/biz';
import {
  Avatar,
  Flex,
  Form,
  msgSuccess,
  Tag,
  Typography,
  useAuthProps,
  inputNumberProps,
  type EditableTableRef,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import type { UpdateFlagOrRemarkParams } from '@slt/services';
import {
  AfterSalesBusinessType,
  AfterSalesBusinessTypeView,
  OrderBillBusinessType,
  enumToOptions,
  maxInputDecimal,
  PushCloudWarehouseStatus,
} from '@slt/utils';
import {
  basicWarehouseSelectInputMore,
  omsAfterSalesBillListDetailQuery,
  omsOrderModifyAddress,
  omsOrderUpdateFlagOrRemark,
  omsAfterSalesUpdateDetailPostAmount,
  omsAfterSalesUpdateRemark,
  omsAfterSalesUpdateWarehouse,
  omsAfterSalesUpdateLogistics,
  omsAfterSalesUpdateType,
  AfterSaleViewModeEnum,
  basicFinanceProjectSelectInput,
  omsAfterSalesUpdateDetailBuyerRefundAmount,
} from '@slt/services';

import type { CommonRecord } from '@slt/base-utils';
import { batchOperationConfirm } from '@slt/biz-ui';
import { useCallback, useMemo, useRef, useState } from 'react';
// TODO: hongyi 20250507 - 循环引用
// eslint-disable-next-line import/no-cycle
import { OrderGoodsTable } from './components/OrderGoodsTable';
import { ReturnedStatus, OrderStatus } from './type';
import type { AfterSaleDetailFormType } from './type';
import { useStyles } from './OrderDetails.styles';
import { AfterSaleOrderPermission } from '../permission';
import { AfterSaleRemarkAttachment } from '../components/supplierDistributionAttachment';
import { getIsOnlineOrder } from '../constants';
import { AfterSalePublishErpStatus } from '../types';
import { parseJSON } from '@slt/base-utils';
import { AfterSalesReturnedStatus } from '../types';

type IProps = {
  modalOpen: boolean;
  saleOrderId: string;
  isView?: boolean;
};

export const useDetailSetting = (props: IProps) => {
  const { styles } = useStyles();
  const { saleOrderId, isView = false } = props;
  const [form] = Form.useForm<AfterSaleDetailFormType>();
  const detailVOList = Form.useWatch('detailVOList', form);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [formValues, setFormValues] = useState<AfterSaleDetailFormType>({});
  if (detailVOList && detailVOList.length > 0) {
    form.setFieldValue(
      'totalWeight',
      detailVOList.reduce((total: number, item: any) => {
        return (total += Number(item?.weight || 0));
      }, 0),
    );
  }

  const { hasAuth: editAfterSaleDetail } = useAuthProps({
    authId: AfterSaleOrderPermission.编辑,
  });
  const { mutate: updateWarehouse } = useMutation(omsAfterSalesUpdateWarehouse);
  const { mutate: updateAddressInfo, isMutating } = useMutation(
    omsOrderModifyAddress,
  );
  const { mutate: getDetail, isMutating: isUpdating } = useMutation(
    omsAfterSalesBillListDetailQuery,
  );
  const getDetailScreen = useCallback(async () => {
    if (saleOrderId) {
      form.resetFields();
      setIsEdit(false);
      const response = await getDetail({ afterSaleOrderId: saleOrderId });
      if (response.message) {
        const responseData = response?.data;
        const [province, city, area, town] = [
          responseData?.province,
          responseData?.city,
          responseData?.area,
          responseData?.town,
        ];
        const responseDealData = {
          ...response.data,
          addressId: responseData?.lastAddressId,
          tag: response.data?.tag?.split(',').map((el) => {
            return {
              id: el,
              label: el,
            };
          }),
          logisticsInfo: {
            id: responseData?.logisticsId || '',
            label: responseData?.logisticsName || '',
            value: responseData?.logisticsId || '',
          },
          warehouseInfo: {
            id: responseData?.refundWarehouseId || '',
            label: responseData?.refundWarehouseName || '',
            value: responseData?.refundWarehouseId || '',
          },
          afterSaleTypeInfo: {
            id: responseData?.afterSaleType || '',
            label: responseData?.afterSaleTypeCaption || '',
            value: responseData?.afterSaleType || '',
          },
          sellerFlag: `${responseData?.sellerFlag}` || '0',
          sendInfo: {
            addressId: [{ label: town, value: responseData?.lastAddressId }],
            detailAddress: responseData?.receiverAddress,
          },
          returnLogisticsName: {
            label: responseData?.returnLogisticsName || '',
            value: responseData?.returnLogisticsName || '',
          },
          buyerCompensateProjectId: {
            key: responseData?.buyerCompensateProjectId,
            value: responseData?.buyerCompensateProjectId,
            label: responseData?.buyerCompensateProjectName,
          },
          sellerCompensateProjectId: {
            key: responseData?.sellerCompensateProjectId,
            value: responseData?.sellerCompensateProjectId,
            label: responseData?.sellerCompensateProjectName,
          },
          remark: {
            afterSaleAttachment: {
              remark: responseData?.remark,
              attachmentUrlList: responseData?.attachment
                ? responseData?.attachment?.split(',')
                : [],
            },
          },
          supplierDistributionRemark: {
            supplierDistributionAttachment: [
              {
                remark:
                  responseData?.afterSaleOrderExtVO?.supplierDistributionRemark,
                attachmentUrlList: responseData?.afterSaleOrderExtVO
                  ?.supplierDistributionAttachment
                  ? responseData?.afterSaleOrderExtVO?.supplierDistributionAttachment.split(
                      ',',
                    )
                  : [],
              },
            ],
          },
        };
        setFormValues(response.data as AfterSaleDetailFormType);
        form?.setFieldsValue({
          ...responseDealData,
        } as AfterSaleDetailFormType);
      }
    }
  }, [saleOrderId, form, getDetail, setFormValues]);
  //修改旗帜和备注
  const { mutate: updateFlagOrTag, isMutating: isUpdateFlagOrTag } =
    useMutation(omsOrderUpdateFlagOrRemark);
  const { mutate: updateSysRemark } = useMutation(omsAfterSalesUpdateRemark);
  //待审核
  const isWaitAudited = useMemo(() => {
    return formValues?.afterSaleStatus === OrderStatus.WaitAudited;
  }, [formValues?.afterSaleStatus]);
  const isEditAble = useMemo(() => {
    if (!formValues) {
      return false;
    }

    const {
      afterSaleType,
      returnStatus,
      pushErpStatus,
      submitSupplier,
      afterSaleStatus,
    } = formValues;

    // 通用条件
    const canEditCommonConditions =
      pushErpStatus !== PushCloudWarehouseStatus.已推送 &&
      submitSupplier !== AfterSalePublishErpStatus.已推送;

    if (!canEditCommonConditions) {
      return false;
    }

    switch (afterSaleType) {
      case AfterSalesBusinessType.退货:
      case AfterSalesBusinessType.拒收退货: {
        const isSellerNotReceived =
          returnStatus === AfterSalesReturnedStatus.NoRefundRequired ||
          returnStatus === AfterSalesReturnedStatus.SellerNotGoods;
        return isSellerNotReceived;
      }

      case AfterSalesBusinessType.退款:
      case AfterSalesBusinessType.补发:
        return afterSaleStatus === OrderStatus.WaitAudited;

      case AfterSalesBusinessType.换货: {
        const isSellerNotReceived =
          returnStatus === AfterSalesReturnedStatus.NoRefundRequired ||
          returnStatus === AfterSalesReturnedStatus.SellerNotGoods;
        return (
          afterSaleStatus === OrderStatus.WaitAudited && isSellerNotReceived
        );
      }

      default:
        return false;
    }
  }, [formValues]);

  const handleFlagAndRemarkSave = useCallback(async () => {
    try {
      const values = await form.validateFields([
        'sellerFlag',
        'sellerWords',
        'remark',
      ]);
      const { sellerFlag } = values;
      const res = await updateFlagOrTag({
        sellerWordsAppend: false,
        sellerWords: values?.sellerWords || '',
        id: formValues?.saleOrderId,
        sellerFlag: Number(sellerFlag),
      } as UpdateFlagOrRemarkParams);

      if (res.success) {
        msgSuccess('保存成功');
      }
    } catch (error) {
      console.error('表单验证或保存失败:', error);
    }
  }, [form, updateFlagOrTag, formValues?.saleOrderId]);
  // 订单基本信息
  const orderBaseInfoConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'id',
        type: 'plainText',
        formItemProps: {
          label: '售后单号',
          name: 'id',
          className: styles.description,
        },
      },
      {
        key: 'saleOrderId',
        type: 'plainText',
        formItemProps: {
          label: '内部单号',
          name: 'saleOrderId',
          className: styles.description,
        },
      },
      {
        key: 'afterSaleTypeInfo',
        formItemProps: {
          label: '售后类型',
          name: 'afterSaleTypeInfo',
          className: styles.description,
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={!isView}
              authId={AfterSaleOrderPermission.编辑}
              request={omsAfterSalesUpdateType}
              labelInValue
              extraParams={{
                afterSaleOrderIdList: [formValues?.id],
              }}
              textClassName="text-description"
              onOk={() => {
                getDetailScreen();
              }}
              configForm={{
                type: 'select',
                fieldProps: {
                  options: enumToOptions(AfterSalesBusinessTypeView),
                  fieldNames: {
                    label: 'label',
                    value: 'value',
                  },
                  searchKey: 'label',
                },
                formItemProps: {
                  name: 'afterSaleType',
                  rules: [{ required: true, message: '请选择售后类型' }],
                },
              }}
            />
          );
        },
      },
      {
        key: 'mallAfterSaleTypeCaption',
        type: 'plainText',
        formItemProps: {
          label: '线上售后类型',
          name: 'mallAfterSaleTypeCaption',
          className: styles.description,
        },
      },
      {
        key: 'srcChannelCaption',
        type: 'plainText',
        formItemProps: {
          label: '售后单来源',
          name: 'srcChannelCaption',
          className: styles.description,
        },
      },
      {
        key: 'warehouseInfo',
        formItemProps: {
          label: '退货仓库',
          name: 'warehouseInfo',
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={
                !isView &&
                formValues?.pushErpStatus !== PushCloudWarehouseStatus.推送中 &&
                formValues?.pushErpStatus !== PushCloudWarehouseStatus.已推送 &&
                formValues?.returnStatus !==
                  AfterSalesReturnedStatus.SellerHasReceiveGoods
                  ? true
                  : false
              }
              authId={AfterSaleOrderPermission.编辑}
              updateField="warehouseInfo"
              labelInValue
              extraParams={{
                afterSaleOrderIdList: [formValues?.id],
              }}
              textClassName="text-description"
              isAutoBlur
              customSave={async (v: CommonRecord) => {
                const response = await updateWarehouse({
                  afterSaleOrderIdList: [formValues?.id] as string[],
                  refundWarehouseId: v?.refundWarehouseId.value as string,
                });
                batchOperationConfirm({
                  response: response,
                  tableId: 'updateWarehouseId',
                  copyKey: 'key',
                  reload: () => getDetailScreen,
                  getTableColumns: () => [
                    {
                      title: '售后订单号',
                      key: 'key',
                      dataIndex: 'key',
                      width: '40%',
                    },
                    {
                      title: '失败原因',
                      key: 'failReason',
                      dataIndex: 'failReason',
                      width: '50%',
                    },
                  ],
                });
                return true;
              }}
              configForm={{
                type: 'warehouseSelect',
                fieldProps: {
                  params: {
                    permission: false,
                    enable: true,
                  },
                  request: basicWarehouseSelectInputMore,
                  fieldNames: {
                    label: 'warehouseName',
                    value: 'id',
                  },
                  searchKey: 'warehouseName',
                },
                formItemProps: {
                  name: 'refundWarehouseId',
                  rules: [{ required: true, message: '请选择仓库' }],
                },
              }}
            />
          );
        },
      },
      {
        key: 'returnLogisticsName',
        formItemProps: {
          label: '退货物流',
          name: 'returnLogisticsName',
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={!isView}
              value={{
                label: formValues?.returnLogisticsName,
                value: formValues?.returnLogisticsName,
              }}
              request={omsAfterSalesUpdateLogistics}
              authId={AfterSaleOrderPermission.编辑}
              updateField="returnLogisticsName"
              labelInValue
              isAutoBlur
              extraParams={{
                afterSaleOrderIdList: [formValues?.id],
                returnLogisticsNo: formValues?.returnLogisticsNo,
              }}
              textClassName="text-description"
              configForm={{
                type: 'returnLogisticsCompanySelect',
                fieldProps: {
                  labelInValue: true,
                  fieldNames: {
                    label: 'logisticsName',
                    value: 'logisticsName',
                  },
                },
                formItemProps: {
                  name: 'returnLogisticsName',
                  rules: [{ required: true, message: '请选择退货物流' }],
                },
              }}
            />
          );
        },
      },
      {
        key: 'returnLogisticsNo',
        formItemProps: {
          label: '退货物流单号',
          name: 'returnLogisticsNo',
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={!isView}
              copyable
              request={omsAfterSalesUpdateLogistics}
              authId={AfterSaleOrderPermission.编辑}
              updateField="returnLogisticsNo"
              labelInValue={false}
              extraParams={{
                afterSaleOrderIdList: [formValues?.id],
                returnLogisticsName: formValues?.returnLogisticsName,
              }}
              textClassName="text-description"
              configForm={{
                type: 'input',
                formItemProps: {
                  name: 'returnLogisticsNo',
                  rules: [{ required: true, message: '请输入退货物流单号' }],
                },
              }}
            />
          );
        },
      },
      {
        key: 'returnStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '退货状态',
          name: 'returnStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'confirmReceiptTime',
        type: 'plainText',
        formItemProps: {
          label: '确认收货时间',
          name: 'confirmReceiptTime',
          className: styles.description,
        },
      },
      {
        key: 'confirmTime',
        type: 'plainText',
        formItemProps: {
          label: '审核时间',
          name: 'confirmTime',
          className: styles.description,
        },
      },
      {
        key: 'refundTime',
        type: 'plainText',
        formItemProps: {
          label: '退款时间',
          name: 'refundTime',
          className: styles.description,
        },
      },
      {
        key: 'gmtCreate',
        type: 'plainText',
        formItemProps: {
          label: '申请时间',
          name: 'gmtCreate',
          className: styles.description,
        },
      },
      {
        key: 'deadlineProcessTime',
        type: 'plainText',
        formItemProps: {
          label: '截止处理时间',
          name: 'deadlineProcessTime',
          className: styles.description,
        },
      },
      {
        key: 'leftProcessTime',
        formItemProps: {
          label: '剩余处理时间',
          name: 'leftProcessTime',
        },
        renderFormItem: () => {
          const deadlineProcessFlag = formValues?.deadlineProcessFlag;
          let color = 'gray';
          if (deadlineProcessFlag === 1) {
            color = 'red';
          }
          if (deadlineProcessFlag === 2) {
            color = 'orange';
          }
          return (
            <>
              <Typography.Text style={{ color }}>
                {deadlineProcessFlag === 2 ? (
                  <Tag color="orange">即将超时</Tag>
                ) : null}
                {deadlineProcessFlag === 1 ? (
                  <Tag color="red">已超时</Tag>
                ) : null}
                {formValues?.leftProcessTime}
              </Typography.Text>
            </>
          );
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
                  src={<img src={formValues?.shopLogoUrl} alt="" />}
                />
              ) : null}
              <span className="text-description">
                {formValues?.shopName || '-'}
              </span>
            </Flex>
          );
        },
      },
      {
        key: 'buyerNick',
        formItemProps: {
          label: '买家账号',
          name: 'buyerNick',
        },
        renderFormItem: () => {
          return (
            <Flex gap={4}>
              {formValues?.buyerNickLogoUrl ? (
                <Avatar
                  size={20}
                  src={<img src={formValues?.buyerNickLogoUrl} alt="" />}
                />
              ) : null}
              <span className="text-description">
                {formValues?.buyerNick || '-'}
              </span>
            </Flex>
          );
        },
      },
      {
        key: 'extOriginalId',
        type: 'plainText',
        formItemProps: {
          label: '线上交易单号',
          name: 'extOriginalId',
          className: styles.description,
        },
      },
      {
        key: 'afterExtOriginalId',
        type: 'plainText',
        formItemProps: {
          label: '线上售后单号',
          name: 'afterExtOriginalId',
          className: styles.description,
        },
      },
      {
        key: 'mallAfterSaleStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '线上售后状态',
          name: 'mallAfterSaleStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'businessType',
        formItemProps: {
          label: '原订单业务类型',
          name: 'businessType',
          className: styles.description,
        },
        renderFormItem: () => {
          return (
            <>
              {enumToOptions(OrderBillBusinessType).find(
                (el) => el?.value === formValues?.businessType,
              )?.label || '-'}
            </>
          );
        },
      },
    ];
  }, [
    formValues?.businessType,
    formValues?.buyerNick,
    formValues?.buyerNickLogoUrl,
    formValues?.deadlineProcessFlag,
    formValues?.id,
    formValues?.leftProcessTime,
    formValues?.returnLogisticsName,
    formValues?.returnLogisticsNo,
    formValues?.shopLogoUrl,
    formValues?.shopName,
    formValues?.pushErpStatus,
    getDetailScreen,
    isView,
    styles.description,
  ]);
  //留言备注旗帜
  const getMessageRemarksFlagConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'buyerRefundWords',
        type: 'plainText',
        formItemProps: {
          label: '售后买家留言',
          name: 'buyerRefundWords',
          className: styles.description,
        },
      },
      {
        key: 'sellerFlag',
        formItemProps: {
          label: '旗帜',
          name: 'sellerFlag',
          className: '!mb-xs',
        },
        renderFormItem: () => (
          <FlagRadioGroup
            options={[
              { key: '0', value: 'gray' },
              { key: '1', value: 'red' },
              { key: '2', value: 'orange' },
              { key: '3', value: 'green' },
              { key: '4', value: 'blue' },
              { key: '5', value: 'purple' },
            ]}
          />
        ),
      },
      {
        key: 'sellerWords',
        type: 'input',
        formItemProps: {
          label: '卖家备注',
          name: 'sellerWords',
          className: styles.wordsFormItem,
          extra: (
            <Typography.Link
              authId={AfterSaleOrderPermission.编辑}
              onClick={() => handleFlagAndRemarkSave()}
            >
              保存并上传旗帜和备注
            </Typography.Link>
          ),
        },
      },
      {
        key: 'remark',
        renderFormItem: () => {
          return (
            <AfterSaleRemarkAttachment
              afterSaleOrderId={saleOrderId}
              viewMode={AfterSaleViewModeEnum.我的视角}
              hasAuth={editAfterSaleDetail && !isView ? true : false}
              reload={getDetailScreen}
            />
          );
        },
        formItemProps: {
          label: '售后附件/备注',
          name: 'remark',
          className: styles.attachmentFormItem,
          labelCol: {
            span: 3,
          },
        },
      },
      {
        key: 'supplierDistributionRemark',
        renderFormItem: () => {
          return (
            <AfterSaleRemarkAttachment
              afterSaleOrderId={saleOrderId}
              viewMode={AfterSaleViewModeEnum.供分视角}
              hasAuth={editAfterSaleDetail && !isView ? true : false}
              afterOpen={() => {
                const isOnlineAfterSaleOrder = getIsOnlineOrder(
                  formValues?.businessType,
                  formValues?.qiMenSupplierFlag ?? false,
                  formValues?.rootOrderId !== '-1',
                );
                return isOnlineAfterSaleOrder;
              }}
              reload={getDetailScreen}
            />
          );
        },
        formItemProps: {
          label: '供分销附件/备注',
          name: 'supplierDistributionRemark',
          className: styles.attachmentFormItem,
          labelCol: {
            span: 3,
          },
        },
      },
    ];
  }, [
    handleFlagAndRemarkSave,
    isView,
    saleOrderId,
    styles.description,
    styles.wordsFormItem,
    styles.attachmentFormItem,
    getDetailScreen,
    editAfterSaleDetail,
    formValues?.businessType,
    formValues?.qiMenSupplierFlag,
    formValues?.rootOrderId,
  ]);
  /**供分销信息 */
  const getDistributionInformationConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'distributorName',
        type: 'plainText',
        formItemProps: {
          label: '分销商',
          name: 'distributorName',
          className: styles.description,
        },
      },
      {
        key: 'submitDistributorName',
        type: 'plainText',
        formItemProps: {
          label: '提交分销商',
          name: 'submitDistributorName',
          className: styles.description,
        },
      },
      {
        key: 'refundStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '分销商退款状态',
          name: 'refundStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'supplierName',
        type: 'plainText',
        formItemProps: {
          label: '供应商',
          name: 'supplierName',
          className: styles.description,
        },
      },
      {
        key: 'submitSupplierCaption',
        type: 'plainText',
        formItemProps: {
          label: '提交供应商',
          name: 'submitSupplierCaption',
          className: styles.description,
        },
      },
      {
        key: 'supplierAfterSaleStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '供应商售后状态',
          name: 'supplierAfterSaleStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'supplierRefundStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '供应商退款状态',
          name: 'supplierRefundStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'supplierRefundAmount',
        type: 'plainText',
        formItemProps: {
          label: '供应商应退',
          name: 'supplierRefundAmount',
          className: styles.description,
        },
      },
      {
        key: 'supplierRefundRealAmount',
        type: 'plainText',
        formItemProps: {
          label: '供应商实退',
          name: 'supplierRefundRealAmount',
          className: styles.description,
        },
      },
    ];
  }, []);
  //买家信息
  const AfterSaleAmountConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'refundAmount',
        type: 'plainText',
        formItemProps: {
          label: '应退金额',
          name: 'refundAmount',
          className: styles.description,
        },
      },
      {
        key: 'refundStatusCaption',
        type: 'plainText',
        formItemProps: {
          label: '退款状态',
          name: 'refundStatusCaption',
          className: styles.description,
        },
      },
      {
        key: 'refundRealAmount',
        type: 'plainText',
        formItemProps: {
          label: '实退金额',
          name: 'refundRealAmount',
          className: styles.description,
        },
      },
      {
        key: 'goodsReturnAmount',
        formItemProps: {
          label: '商品售后金额',
          name: 'goodsReturnAmount',
          className: styles.description,
        },
        renderFormItem: () => {
          return (
            <Typography.Text className={styles.description}>
              {Number(formValues?.amount || 0).toFixed(2)}
            </Typography.Text>
          );
        },
      },
      {
        key: 'refundPostAmount',
        formItemProps: {
          label: '退运费金额',
          name: 'refundPostAmount',
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={
                !isView &&
                formValues?.afterSaleType !== AfterSalesBusinessType.补发
                  ? true
                  : false
              }
              authId={AfterSaleOrderPermission.编辑}
              request={omsAfterSalesUpdateDetailPostAmount}
              updateField="refundPostAmount"
              labelInValue={false}
              extraParams={{
                afterSaleOrderIdList: [formValues?.id],
              }}
              onOk={() => {
                getDetailScreen();
              }}
              textClassName="text-description"
              configForm={{
                type: 'inputNumber',
                formItemProps: {
                  name: 'refundPostAmount',
                  rules: [{ required: true, message: '退运费金额' }],
                },
              }}
            />
          );
        },
      },
      ...(formValues?.afterSaleType === AfterSalesBusinessType.退货 ||
      formValues?.afterSaleType === AfterSalesBusinessType.拒收退货
        ? [
            {
              key: 'buyerCompensateAmount',
              formItemProps: {
                label: '买家应补',
                name: 'buyerCompensateAmount',
              },
              renderFormItem: () => {
                return (
                  <TextItemEdit
                    isEditAble={
                      !isView &&
                      (formValues?.afterSaleType ===
                        AfterSalesBusinessType.退货 ||
                        formValues?.afterSaleType ===
                          AfterSalesBusinessType.拒收退货) &&
                      isWaitAudited
                        ? true
                        : false
                    }
                    authId={AfterSaleOrderPermission.编辑}
                    request={omsAfterSalesUpdateDetailBuyerRefundAmount}
                    updateField="buyerCompensateAmount"
                    labelInValue={false}
                    nilValue={-1}
                    extraParams={{
                      afterSaleOrderIdList: [formValues?.id],
                    }}
                    onOk={() => {
                      void getDetailScreen();
                    }}
                    textClassName="text-description"
                    configForm={{
                      type: 'inputNumber',
                      formItemProps: {
                        name: 'buyerCompensateAmount',
                        rules: [{ required: true, message: '买家应补金额' }],
                      },
                      fieldProps: {
                        ...inputNumberProps.price,
                        min: 0,
                        max: maxInputDecimal,
                        placeholder: '买家应补金额',
                      },
                    }}
                  />
                );
              },
            },
            {
              key: 'buyerCompensateProjectId',
              formItemProps: {
                label: '买家应补收入项目',
                name: 'buyerCompensateProjectId',
                labelCol: {
                  span: 8,
                },
              },
              renderFormItem: () => {
                return (
                  <TextItemEdit
                    isEditAble={
                      !isView &&
                      (formValues?.afterSaleType ===
                        AfterSalesBusinessType.退货 ||
                        formValues?.afterSaleType ===
                          AfterSalesBusinessType.拒收退货) &&
                      isWaitAudited
                        ? true
                        : false
                    }
                    authId={AfterSaleOrderPermission.编辑}
                    request={omsAfterSalesUpdateDetailBuyerRefundAmount}
                    updateField="refundPostAmount"
                    labelInValue
                    extraParams={{
                      afterSaleOrderIdList: [formValues?.id],
                    }}
                    onOk={() => {
                      getDetailScreen();
                    }}
                    textClassName="text-description"
                    configForm={{
                      type: 'incomeProjectSelect',
                      fieldProps: {
                        placeholder: '买家应补收入项目',
                        request: basicFinanceProjectSelectInput,
                        allowClear: false,
                        params: {
                          projectType: 1,
                          hasSubaccount: false,
                          enable: true,
                          projectNoPrefix: 6003, // 固定传参，只查其他收入合计项目
                        },
                      },
                      formItemProps: {
                        name: 'buyerCompensateProjectId',
                        rules: [
                          { required: true, message: '买家应补收入项目' },
                        ],
                      },
                    }}
                  />
                );
              },
            },
          ]
        : []),
      ...(formValues?.afterSaleType === AfterSalesBusinessType.退款
        ? [
            {
              key: 'sellerCompensateAmount',
              formItemProps: {
                label: '卖家应补',
                name: 'sellerCompensateAmount',
              },
              renderFormItem: () => {
                return (
                  <TextItemEdit
                    isEditAble={
                      !isView &&
                      formValues?.afterSaleType ===
                        AfterSalesBusinessType.退款 &&
                      isWaitAudited
                        ? true
                        : false
                    }
                    authId={AfterSaleOrderPermission.编辑}
                    request={omsAfterSalesUpdateDetailBuyerRefundAmount}
                    updateField="sellerCompensateAmount"
                    labelInValue={false}
                    nilValue={-1}
                    extraParams={{
                      afterSaleOrderIdList: [formValues?.id],
                    }}
                    onOk={() => {
                      void getDetailScreen();
                    }}
                    textClassName="text-description"
                    configForm={{
                      type: 'inputNumber',
                      formItemProps: {
                        name: 'sellerCompensateAmount',
                        rules: [{ required: true, message: '卖家应补金额' }],
                      },
                      fieldProps: {
                        ...inputNumberProps.price,
                        min: 0,
                        max: maxInputDecimal,
                        placeholder: '卖家应补金额',
                      },
                    }}
                  />
                );
              },
            },
            {
              key: 'sellerCompensateProjectId',
              formItemProps: {
                label: '卖家应补费用项目',
                name: 'sellerCompensateProjectId',
                labelCol: {
                  span: 8,
                },
              },
              renderFormItem: () => {
                return (
                  <TextItemEdit
                    isEditAble={
                      !isView &&
                      formValues?.afterSaleType !==
                        AfterSalesBusinessType.补发 &&
                      isWaitAudited
                        ? true
                        : false
                    }
                    authId={AfterSaleOrderPermission.编辑}
                    request={omsAfterSalesUpdateDetailBuyerRefundAmount}
                    updateField="sellerCompensateProjectId"
                    labelInValue
                    extraParams={{
                      afterSaleOrderIdList: [formValues?.id],
                    }}
                    onOk={() => {
                      void getDetailScreen();
                    }}
                    textClassName="text-description"
                    configForm={{
                      type: 'costProjectSelect',
                      fieldProps: {
                        placeholder: '请选择',
                        allowClear: false,
                        request: basicFinanceProjectSelectInput,
                        params: {
                          projectType: 2,
                          hasSubaccount: false,
                          enable: true,
                          projectNoPrefix: 6006, // 固定传参，只查费用合计项目
                        },
                      },
                      formItemProps: {
                        name: 'sellerCompensateProjectId',
                        rules: [
                          { required: true, message: '卖家应补费用项目' },
                        ],
                      },
                    }}
                  />
                );
              },
            },
          ]
        : []),
    ];
  }, [
    styles.description,
    formValues?.afterSaleType,
    formValues?.id,
    isView,
    formValues?.amount,
    getDetailScreen,
    isWaitAudited,
  ]);
  //商品table
  const getOrderGoodsConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'detailVOList',
        formItemProps: {
          label: null,
          name: 'detailVOList',
          wrapperCol: {
            flex: '1',
          },
        },
        colProps: {
          span: 24,
        },
        renderFormItem: () => (
          <>
            <OrderGoodsTable
              id={formValues?.id || ''}
              saleOrderId={formValues?.saleOrderId || ''}
              afterSaleType={formValues?.afterSaleType}
              isEditAble={isEditAble}
              srcChannel={formValues?.srcChannel}
              platformType={formValues?.platformType}
              businessType={formValues?.businessType}
              editableTableRef={editableTableRef}
              returnStatus={formValues?.returnStatus}
              afterSaleStatus={formValues?.afterSaleStatus}
              formValues={formValues}
              isView={isView}
              onReload={getDetailScreen}
            />
          </>
        ),
      },
    ];
  }, [isEditAble, isView, formValues, getDetailScreen]);

  const handleReceiverSave = async () => {
    try {
      const values = await form.validateFields([
        'receiverName',
        'receiverMobile',
        'receiverTel',
        'sendInfo',
      ]);

      const sendInfo = values.sendInfo as
        | {
            addressId: Array<{ label?: string; value?: string } | null>;
            detailAddress?: string;
          }
        | undefined;

      if (!sendInfo?.addressId) {
        console.error('sendInfo 或 addressId 不存在');
        return;
      }

      const [province, city, area, town] = sendInfo.addressId;

      const params: any = {
        receiverName: values.receiverName ?? '',
        receiverMobile: values.receiverMobile ?? '',
        receiverTel: values.receiverTel ?? '',
        saleOrderId: formValues?.id ?? '',
        province: province?.label ?? '',
        city: city?.label ?? '',
        area: area?.label ?? '',
        town: town?.label ?? '',
        lastAddressId: town?.value ?? '',
        receiverAddress: sendInfo.detailAddress ?? '',
      };

      const res = await updateAddressInfo(params);
      if (res.success) {
        msgSuccess('保存成功');
      }
    } catch (error) {
      console.error('表单验证或保存失败:', error);
    }
  };

  return {
    // contactInfoConfigs,
    getMessageRemarksFlagConfig,
    handleReceiverSave,
    getOrderGoodsConfig,
    isEditAble,
    form,
    AfterSaleAmountConfig,
    formValues,
    orderBaseInfoConfig,
    isMutating,
    setFormValues,
    isEdit,
    setIsEdit,
    getDetailScreen,
    isUpdating,
    getDistributionInformationConfig,
  };
};
