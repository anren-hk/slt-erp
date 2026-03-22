import {
  AddressRecognition,
  FlagRadioGroup,
  TextItemEdit,
} from '@/components/biz';
import { SelectOrderTagsModal } from '@/components/biz/selectOrderTagsModal/SelectOrderTagsModal';
import {
  Flex,
  Form,
  GoodsImage,
  Modal,
  msgSuccess,
  Tag,
  Typography,
  type EditableTableRef,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { callNumberRegexp, mobileWithExtRegexp } from '@slt/base-utils';
import {
  AreaCompact,
  batchOperationConfirm,
  type AddressCascaderRef,
} from '@slt/biz-ui';
import type { YTRequest } from '@slt/net';
import { net } from '@slt/net';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import type {
  BatchOperationResultVO,
  OmsOrderCancelOrReverseParams,
  OmsOrderSalesActionsParams,
  UpdateFlagOrRemarkParams,
} from '@slt/services';
import {
  basicWarehouseSelectList,
  omsOrderAddTag,
  omsOrderDetail,
  omsOrderDetailApprove,
  omsOrderDetailCancelException,
  omsOrderDetailCancelOrder,
  omsOrderDetailConvertToExceptionOrder,
  omsOrderDetailReverseApprove,
  omsOrderDetailReverseCancelOrder,
  omsOrderDetailUpdateSystemRemark,
  omsOrderModifyAddress,
  omsOrderModifyWarehouse,
  omsOrderRemoveTag,
  omsOrderUpdateFlagOrRemark,
  type OrderData,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { OrderGoodsTable } from './components/OrderGoodsTable';
import { useStyles } from './OrderDetails.styles';
import { Permission } from './permission';
import { type OrderAction } from './type';
import { OrderActionTextMap, type ReceiverFormValues } from './type';
import { OrderStatus } from '../order/orderManagement/constants';
import { EditExpressSingle } from '../order/orderManagement/orderList/components/editExpressSingle/EditExpressSingle';
import { validateMobileRule } from '@/utils/common';

const specialTagList = [
  '商品未对应',
  '平台代发',
  'WMS取消失败',
  '发货前售后',
  '发货后售后',
];

type IProps = {
  modalOpen: boolean;
  saleOrderId: string;
};

type ResponseData = Omit<OrderData, 'tag'> & {
  tag: Array<{ label: string; id: string }>;
  addressId?: string;
  warehouseInfo: { label: string; value: string; id: string };
};

export const useDetailSetting = (props: IProps) => {
  const { styles } = useStyles();
  const { saleOrderId } = props;
  const [form] = Form.useForm<ResponseData>();
  const [formValues, setFormValues] = useState<OrderData>();
  const saleOrderDetailVoList = Form.useWatch('saleOrderDetailVoList', form);
  const editableTableRef = useRef<EditableTableRef>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [tagList, setTagList] = useState<string[]>([]);

  const addressCascaderRef = useRef<AddressCascaderRef>(null);

  const { mutate: getDetail, isMutating: isUpdating } =
    useMutation(omsOrderDetail);
  //编辑地址
  const { mutate: updateAddressInfo, isMutating } = useMutation(
    omsOrderModifyAddress,
  );
  //新增标签
  const { mutate: addTag } = useMutation(omsOrderAddTag);
  //移除标签
  const { mutate: removeTag } = useMutation(omsOrderRemoveTag);
  //修改旗帜和备注
  const { mutate: updateFlagOrTag } = useMutation(omsOrderUpdateFlagOrRemark);
  //单个修改系统备注
  const { mutate: updateSystemRemark } = useMutation(
    omsOrderDetailUpdateSystemRemark,
  );

  if (saleOrderDetailVoList && saleOrderDetailVoList.length > 0) {
    form.setFieldValue(
      'totalWeight',
      saleOrderDetailVoList.reduce((total: number, item: any) => {
        return (total += Number(item.weight || 0));
      }, 0),
    );
  }

  const getDetailScreen = useCallback(async () => {
    if (saleOrderId) {
      form.resetFields();
      setIsEdit(false);
      const response = await getDetail({ saleOrderId });
      if (response.message) {
        const responseData = response?.data;
        const tagList = responseData?.tag ? responseData?.tag?.split(',') : [];

        const responseDealData = {
          ...response.data,
          addressId: responseData?.lastAddressId,
          tag: tagList?.map((el) => {
            return {
              id: el,
              label: el,
            };
          }),
          warehouseInfo: {
            id: responseData?.warehouseId || '',
            label: responseData?.warehouseName || '',
            value: responseData?.warehouseId || '',
          },

          sellerFlag: `${responseData?.sellerFlag}` || '0',
          sendInfo: {
            addressId: [
              {
                label: responseData?.town || '',
                value: responseData?.lastAddressId || '',
              },
            ],
            detailAddress: responseData?.receiverAddress || '',
          },
        };
        setFormValues(responseData);
        setTagList(tagList);
        form?.setFieldsValue({
          ...responseDealData,
          deadlineDeliveryFlag: responseData?.deadlineDeliveryFlag || 0,
        });
      }
    }
  }, [saleOrderId, form, getDetail, setFormValues]);

  const handleFlagAndRemarkSave = useCallback(
    async (flag: 'seller' | 'system') => {
      if (flag === 'seller') {
        const values = await form.validateFields(['sellerFlag', 'sellerWords']);
        const { sellerFlag, sellerWords } = values;
        const res = await updateFlagOrTag({
          sellerWordsAppend: false,
          sellerWords: sellerWords || '',
          id: formValues?.id,
          sellerFlag: Number(sellerFlag),
        } as UpdateFlagOrRemarkParams);
        //TODO-返回值兼容优化
        if (res.code === 200) {
          //错误信息需要以弹窗形式展示
          if (res.message && res.message !== 'success') {
            Modal.warn({
              title: '提示',
              content: res.message || '操作失败',
              okText: '关闭',
            });
          } else {
            msgSuccess('保存成功');
          }
        }
      } else if (flag === 'system') {
        form
          .validateFields(['remark'])
          .then(async (values) => {
            const res = await updateSystemRemark({
              id: formValues?.id,
              remark: values?.remark || '',
            } as UpdateFlagOrRemarkParams);
            if (res.success) {
              msgSuccess('保存成功');
            }
          })
          .catch((error) => {
            console.error('表单验证失败:', error);
          });
      }
    },
    [formValues?.id, form, updateFlagOrTag, updateSystemRemark],
  );

  /**新增标签 */
  const handleAddTag = useCallback(
    async (tags: { tagNames: string[] }, onCancel: () => void) => {
      const { tagNames } = tags;
      if (!formValues?.id) {
        return;
      }

      const res = await addTag({
        orderIds: [formValues.id],
        tagNames,
      });
      onCancel?.();
      if (res?.success) {
        msgSuccess('添加成功');
        const newTagList = [...new Set([...tagList, ...tagNames])];
        setTagList(newTagList);
      }
    },
    [addTag, formValues?.id, tagList],
  );

  /**批量移除标签 */
  const handleBatchRemoveTag = useCallback(
    async (tags: { tagNames: string[] }, onCancel: () => void) => {
      const { tagNames } = tags;
      if (!formValues?.id) {
        return;
      }

      const res = await removeTag({
        orderIds: [formValues?.id],
        tagNames,
      });
      onCancel?.();
      if (res?.success) {
        msgSuccess('移除成功');
        const newTagList = tagList?.filter((item) => !tagNames.includes(item));
        setTagList(newTagList);
      }
    },
    [formValues?.id, removeTag, tagList],
  );

  /**单个移除标签 */
  const handleRemoveTag = useCallback(
    async (e: React.MouseEvent<HTMLElement>, tagName: string) => {
      e.preventDefault();
      if (!formValues?.id) {
        return;
      }

      const res = await removeTag({
        orderIds: [formValues?.id],
        tagNames: [tagName],
      });
      if (res?.success) {
        msgSuccess('移除成功');
        const newTagList = tagList?.filter((item) => item !== tagName);
        setTagList(newTagList);
      }
    },
    [formValues?.id, removeTag, tagList],
  );

  // 订单基本信息
  const orderBaseInfoConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'id',
        type: 'plainText',
        formItemProps: {
          label: '内部订单号',
          name: 'id',
          className: styles.description,
        },
      },
      {
        key: 'extOriginalId',
        type: 'plainText',
        formItemProps: {
          label: '线上订单号',
          name: 'extOriginalId',
          className: styles.description,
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
              <GoodsImage size={20} src={formValues?.shopLogoUrl || ''} />
              <span className="text-description">
                {formValues?.shopName || '-'}
              </span>
            </Flex>
          );
        },
      },
      {
        key: 'srcChannelCaption',
        type: 'plainText',
        formItemProps: {
          label: '订单来源',
          name: 'srcChannelCaption',
          className: styles.description,
        },
      },
      {
        key: 'warehouseInfo',
        formItemProps: {
          label: '仓库',
          name: 'warehouseInfo',
        },
        renderFormItem: () => {
          return (
            <TextItemEdit
              isEditAble={
                ![
                  OrderStatus.Delivering,
                  OrderStatus.Delivered,
                  OrderStatus.ProcessingPayment,
                ].includes(formValues?.orderStatus as OrderStatus)
              }
              request={omsOrderModifyWarehouse}
              needMsgTip={false}
              onOk={(response) => {
                batchOperationConfirm({
                  response:
                    response as NetQueryDataType<BatchOperationResultVO>,
                  tableId: 'orderDetailsWarehouseInfo',
                  optName: '操作结果',
                  getTableColumns: () => [
                    {
                      title: '订单号',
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
              }}
              authId={Permission.Edit}
              updateField="warehouseInfo"
              labelInValue
              extraParams={{
                saleOrderIdList: [formValues?.id],
                modifyType: 2,
                orderRangeType: 1,
              }}
              textClassName="text-description"
              configForm={{
                type: 'warehouseSelect',
                fieldProps: {
                  request: basicWarehouseSelectList,
                  fieldNames: {
                    label: 'warehouseName',
                    value: 'id',
                  },
                  searchKey: 'warehouseName',
                  params: {
                    permission: false,
                  },
                },
                formItemProps: {
                  name: 'warehouseId',
                  rules: [{ required: true, message: '请选择仓库' }],
                },
              }}
            />
          );
        },
      },
      {
        key: 'logisticsInfo',
        formItemProps: {
          label: '物流',
          name: 'logisticsInfo',
        },
        renderFormItem: () => {
          return (
            <EditExpressSingle
              authId={Permission.Edit}
              orderId={formValues?.id as string}
              logisticName={formValues?.logisticsName}
              logisticNo={formValues?.logisticsNo}
              copyable
              editable={
                ![
                  OrderStatus.Delivered,
                  OrderStatus.ProcessingPayment,
                ].includes(formValues?.orderStatus as OrderStatus)
              }
              onSaveCallback={(obj) => {
                setFormValues({
                  ...formValues,
                  logisticsName: obj?.logisticsName,
                  logisticsId: obj?.logisticsId,
                } as OrderData);
              }}
            />
          );
        },
      },
      {
        key: 'orderCreateTime',
        type: 'plainText',
        formItemProps: {
          label: '下单时间',
          name: 'orderCreateTime',
          className: styles.description,
        },
      },
      {
        key: 'payTime',
        type: 'plainText',
        formItemProps: {
          label: '付款时间',
          name: 'payTime',
          className: styles.description,
        },
      },
      {
        key: 'deadlineDeliveryTime',
        type: 'plainText',
        formItemProps: {
          label: '截止发货时间',
          name: 'deadlineDeliveryTime',
          className: styles.description,
        },
      },
      {
        key: 'totalWeight',
        type: 'plainText',
        formItemProps: {
          label: '重量',
          name: 'totalWeight',
          className: styles.description,
        },
      },
      {
        key: 'buyerNick',
        type: 'plainText',
        formItemProps: {
          label: '买家账号',
          name: 'buyerNick',
          className: styles.description,
        },
      },
      {
        key: 'leftDeliveryTime',
        formItemProps: {
          label: '剩余发货时间',
          name: 'leftDeliveryTime',
        },
        renderFormItem: () => {
          const orderDeadFlag = formValues?.deadlineDeliveryFlag;
          let color = 'gray';
          if (orderDeadFlag === 1) {
            color = 'red';
          }
          if (orderDeadFlag === 2) {
            color = 'orange';
          }
          return (
            <>
              <Typography.Text style={{ color }}>
                {orderDeadFlag === 2 ? (
                  <Tag color="orange">即将超时</Tag>
                ) : null}
                {orderDeadFlag === 1 ? <Tag color="red">已超时</Tag> : null}
                {formValues?.leftDeliveryTime}
              </Typography.Text>
            </>
          );
        },
      },
      {
        key: 'tag',
        colProps: {
          span: 24,
        },
        renderFormItem: () => (
          <SelectOrderTagsModal
            title="修改标签"
            isOrderStrategy={false}
            queryTagParams={{
              getAll: false,
            }}
            onAdd={handleAddTag}
            onRemove={handleBatchRemoveTag}
            trigger={(onClick) => {
              return (
                <Flex>
                  {tagList?.length > 0
                    ? tagList?.map((item: string) => {
                        return (
                          <Tag
                            key={item}
                            closable={!specialTagList.includes(item)}
                            onClose={(e) => {
                              handleRemoveTag(e, item);
                            }}
                          >
                            {item}
                          </Tag>
                        );
                      })
                    : null}
                  <Typography.Link onClick={onClick}>
                    请选择标签
                  </Typography.Link>
                </Flex>
              );
            }}
          />
        ),
        formItemProps: {
          label: '订单标签',
          name: 'tag',
        },
      },
    ];
  }, [
    styles.description,
    formValues,
    handleAddTag,
    handleBatchRemoveTag,
    tagList,
    handleRemoveTag,
  ]);
  //留言备注旗帜
  const getMessageRemarksFlagConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'buyerWords',
        type: 'plainText',
        formItemProps: {
          label: '买家留言',
          name: 'buyerWords',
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
              authId={Permission.Edit}
              onClick={() => handleFlagAndRemarkSave('seller')}
            >
              保存
            </Typography.Link>
          ),
        },
      },
      {
        key: 'remark',
        type: 'input',
        formItemProps: {
          label: '系统备注',
          name: 'remark',
          className: styles.wordsFormItem,
          extra: (
            <Typography.Link
              authId={Permission.Edit}
              onClick={() => handleFlagAndRemarkSave('system')}
            >
              保存
            </Typography.Link>
          ),
        },
      },
    ];
  }, [handleFlagAndRemarkSave, styles.description, styles.wordsFormItem]);
  //买家信息
  const getReadOnlyBuyerInfoConfig: FormItemConfigDTO[] = useMemo(() => {
    const commonClassName = `${styles.description} truncate`;
    return [
      {
        key: 'receiverName',
        type: 'plainText',
        formItemProps: {
          label: '姓名',
          name: 'receiverName',
          className: commonClassName,
        },
        fieldProps: {
          ellipsis: true,
        },
      },
      {
        key: 'receiverMobile',
        type: 'plainText',
        formItemProps: {
          label: '手机',
          name: 'receiverMobile',
          className: commonClassName,
        },
        fieldProps: {
          ellipsis: true,
        },
      },
      {
        key: 'receiverTel',
        type: 'plainText',
        formItemProps: {
          label: '电话',
          name: 'receiverTel',
          className: commonClassName,
        },
        fieldProps: {
          ellipsis: true,
        },
      },
      {
        key: 'address',
        formItemProps: {
          label: '地址',
          name: 'address',
          className: styles.description,
        },
        colProps: {
          span: 24,
        },
        renderFormItem: () => {
          return (
            <Typography.Text className="break-all">
              {formValues?.province}
              {formValues?.city}
              {formValues?.area}
              {formValues?.town}
              {formValues?.receiverAddress}
            </Typography.Text>
          );
        },
      },
    ];
  }, [
    formValues?.area,
    formValues?.city,
    formValues?.province,
    formValues?.receiverAddress,
    formValues?.town,
    styles.description,
  ]);
  //买家编辑
  const getEditBuyerInfoConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'aiAddress',
        renderFormItem: () => {
          return (
            <AddressRecognition
              updateCallback={(v) => {
                form?.setFieldsValue({
                  receiverName: v.name,
                  receiverMobile: v.phone,
                  detailAddress: v.detailAddress,
                  deliveryAddress: v.lastNode ? [v.lastNode] : undefined,
                  receiverTel: v.tel,
                });
                form.setFieldValue(
                  ['sendInfo', 'detailAddress'],
                  v.detailAddress,
                );
                if (v.lastNode) {
                  addressCascaderRef?.current?.onManualTriggerEcho([
                    v.lastNode,
                  ]);
                }
              }}
            />
          );
        },
        colProps: {
          span: 24,
        },
        formItemProps: {
          label: '智能识别',
          name: 'aiAddress',
          className: '!mb-xs',
          wrapperCol: {
            flex: '1',
          },
        },
      },
      {
        key: 'receiverName',
        type: 'input',
        fieldProps: {
          maxLength: 50,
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
        formItemProps: {
          label: '收件人手机',
          name: 'receiverMobile',
          className: '!mb-xs',
          rules: [
            validateMobileRule('receiverTel'),
            {
              pattern: mobileWithExtRegexp,
              message: '手机号格式不正确',
            },
          ],
        },
      },
      {
        key: 'receiverTel',
        type: 'input',
        formItemProps: {
          label: '收件人电话',
          ssName: '!mb-xs',
          name: 'receiverTel',
          rules: [
            validateMobileRule('receiverMobile'),
            {
              pattern: callNumberRegexp,
              message: '电话号格式不正确',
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
          name: ['sendInfo', 'addressId'],
        },
        renderFormItem: () => (
          <AreaCompact
            addressName={['sendInfo', 'addressId']}
            addressCascaderRef={addressCascaderRef}
            detailName={['sendInfo', 'detailAddress']}
            detailNameLen={200}
            labelInValue
            addressCascaderProps={{
              changeOnSelect: true,
            }}
            rules={{
              address: [
                { required: true, message: '请选择收件人地址' },
                () => ({
                  validator(_, value) {
                    return value?.length < 3
                      ? Promise.reject(new Error('地址至少选到区级'))
                      : Promise.resolve();
                  },
                }),
              ],
              detail: [{ required: true, message: '请输入详细地址' }],
            }}
          />
        ),
      },
    ];
  }, [addressCascaderRef, form]);

  //商品table
  const getOrderGoodsConfig: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'saleOrderDetailVoList',
        formItemProps: {
          label: null,
          name: 'saleOrderDetailVoList',
          wrapperCol: {
            flex: '1',
          },
        },
        colProps: {
          span: 24,
        },
        renderFormItem: () =>
          formValues ? (
            <OrderGoodsTable
              editableTableRef={editableTableRef}
              orderData={formValues}
            />
          ) : null,
      },
    ];
  }, [formValues]);

  const actionRequestMap: Record<
    OrderAction,
    (
      param: OmsOrderSalesActionsParams | OmsOrderCancelOrReverseParams,
    ) => YTRequest<BatchOperationResultVO>
  > = useMemo(() => {
    return {
      Approve: omsOrderDetailApprove,
      ReverseApprove: omsOrderDetailReverseApprove,
      CancelException: omsOrderDetailCancelException,
      CancelOrder: omsOrderDetailCancelOrder,
      ConvertToExceptionOrder: omsOrderDetailConvertToExceptionOrder,
      ReverseCancelOrder: omsOrderDetailReverseCancelOrder,
    };
  }, []);

  const handleActions = useCallback(
    (type: OrderAction) => {
      Modal.confirm({
        title: '提示',
        content: `是否确认对该订单进行${OrderActionTextMap[type]}`,
        onOk: async () => {
          const key = ['CancelOrder', 'ReverseCancelOrder'].includes(type)
            ? 'saleOrderIds'
            : 'saleOrderIdList';
          const response = await net.fetch(
            actionRequestMap[type]({
              [key]: [formValues?.id],
            }),
          );
          if (response.success) {
            batchOperationConfirm({
              response,
              tableId: 'otherOrderOperateResult',
              optName: '操作结果',
              copyKey: 'key',
              reload: () => {
                void getDetailScreen();
              },
              getTableColumns: () => [
                {
                  title: '订单号',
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
          }
        },
      });
    },
    [actionRequestMap, formValues?.id, getDetailScreen],
  );

  const handleConvertToExceptionOrder = useCallback(
    async (params: OmsOrderSalesActionsParams) => {
      const response = await net.fetch(
        omsOrderDetailConvertToExceptionOrder(params),
      );
      batchOperationConfirm({
        response,
        tableId: 'otherOrderOperateResult',
        optName: '操作结果',
        copyKey: 'key',
        reload: () => {
          void getDetailScreen();
        },
        getTableColumns: () => [
          {
            title: '订单号',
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
      const { failList } = response.data || {};
      if (failList?.length) {
        return false;
      } else {
        return true;
      }
    },
    [getDetailScreen],
  );

  const handleReceiverSave = async () => {
    try {
      const values = (await form.validateFields([
        'receiverName',
        'receiverMobile',
        'receiverTel',
        'sendInfo',
      ])) as unknown as ReceiverFormValues;

      const {
        sendInfo: { addressId, detailAddress },
        ...rest
      } = values;

      const [province, city, area, town] = addressId;

      const params = {
        ...rest,
        saleOrderId: formValues?.id,
        province: province.label,
        city: city.label,
        area: area.label,
        town: town?.label,
        lastAddressId: town?.value || area?.value,
        receiverAddress: detailAddress,
      };

      const res = await updateAddressInfo(params);
      if (res.success) {
        msgSuccess('保存成功');
        void getDetailScreen();
      }
    } catch (error) {
      console.error('表单验证或保存失败:', error);
    }
  };

  return {
    // contactInfoConfigs,
    getMessageRemarksFlagConfig,
    getEditBuyerInfoConfig,
    handleReceiverSave,
    getOrderGoodsConfig,
    form,
    getReadOnlyBuyerInfoConfig,
    formValues,
    orderBaseInfoConfig,
    isMutating,
    setFormValues,
    isEdit,
    setIsEdit,
    actionRequestMap,
    handleActions,
    getDetailScreen,
    isUpdating,
    handleConvertToExceptionOrder,
  };
};
