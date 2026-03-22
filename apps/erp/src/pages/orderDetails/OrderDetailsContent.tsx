import {
  Button,
  ConfigForm,
  Divider,
  Flex,
  Form,
  Partition,
  Tag,
  Typography,
  Spin,
  msgSuccess,
  useAuthProps,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import { useEffect, useMemo, useCallback } from 'react';
import { SelectExceptionModal } from '@/components/biz/selectExceptionModal/SelectExceptionModal';
import type { SelectExceptionParams } from '@/components/biz/selectExceptionModal/SelectExceptionModal.type';
import { useStyles } from './OrderDetails.styles';
import CancelOrder from './components/CancelOrder';
import Reshipment from './components/Reshipment';
import { OrderActionsByStatus, OrderActionTextMap } from './type';
import {
  OrderStatus,
  OrderStatusColor,
  OrderStatusTextMap,
} from '../order/orderManagement/constants';
import { useDetailSetting } from './useDetailSetting';
import { Permission } from './permission';
import { OrderGoodsInfo } from './components/OrderGoodsInfo';
import { OrderOperateLog } from '../order/components/orderOperateLog/OrderOperateLog';
import { isNil } from 'lodash-es';

const { Text } = Typography;

interface ContentProps {
  saleOrderId: string;
  operateModule: string;
  modalOpen?: boolean;
}

export const OrderDetailsContent = (props: ContentProps) => {
  const { saleOrderId, operateModule, modalOpen = true } = props;
  const { styles } = useStyles();

  const {
    formValues,
    isUpdating,
    form,
    setIsEdit,
    isEdit,
    getDetailScreen,
    handleActions,
    orderBaseInfoConfig,
    getMessageRemarksFlagConfig,
    getReadOnlyBuyerInfoConfig,
    getEditBuyerInfoConfig,
    getOrderGoodsConfig,
    handleReceiverSave,
    handleConvertToExceptionOrder,
  } = useDetailSetting({ modalOpen, saleOrderId });

  const { id, orderStatus, businessType } = formValues || {};

  useEffect(() => {
    void getDetailScreen();
  }, [getDetailScreen]);

  const handleOk = useCallback(
    async (obj: SelectExceptionParams) => {
      if (id) {
        const { exceptionMessage, exceptionList } = obj;
        const requestParams = {
          saleOrderIdList: [id],
          exceptionId: exceptionList?.[0]?.value,
          exceptionMessage,
        };
        const response = await handleConvertToExceptionOrder(requestParams);
        return response;
      }
    },
    [id, handleConvertToExceptionOrder],
  );

  const { hasAuth } = useAuthProps({
    authId: Permission.Edit,
  });

  const handleCopy = useCallback(() => {
    const {
      province = '',
      city = '',
      area = '',
      town = '',
      receiverAddress = '',
    } = formValues || {};
    const text = `姓名：${form.getFieldValue('receiverName') || '-'}、手机：${form.getFieldValue('receiverMobile') || '-'}、电话：${form.getFieldValue('receiverTel') || '-'}、地址：${province}${city}${area}${town}${receiverAddress}`;
    void copyToClipboard(text);
    msgSuccess('复制成功');
  }, [form, formValues]);

  const handleEdit = useCallback(async () => {
    if (isEdit) {
      await form.validateFields();
      await handleReceiverSave();
    }

    setIsEdit(!isEdit);
  }, [form, handleReceiverSave, isEdit, setIsEdit]);

  const orderActionsList = useMemo(() => {
    return !isNil(orderStatus) ? OrderActionsByStatus[orderStatus] : [];
  }, [orderStatus]);

  type StatusKey = keyof typeof OrderStatusColor;
  const raw = orderStatus ?? OrderStatus.WaitPay;
  const statusKey = (
    raw in OrderStatusColor ? raw : OrderStatus.WaitPay
  ) as StatusKey;

  return (
    <Spin spinning={isUpdating}>
      <Flex gap={8} justify="align-center">
        <Text className={styles.groupTitle}>内部订单号: {id}</Text>
        {!isNil(orderStatus) ? (
          <Tag bordered color={OrderStatusColor[statusKey]}>
            {OrderStatusTextMap[statusKey]}
          </Tag>
        ) : null}
      </Flex>
      <Divider className="my-sm" />
      <Flex justify="flex-end" gap={8}>
        {orderActionsList?.map((el) => {
          switch (el) {
            case 'ConvertToExceptionOrder': {
              return (
                <SelectExceptionModal
                  key="convert"
                  queryTagParams={{ getAll: false }}
                  showExceptionDes
                  onOk={handleOk}
                  trigger={(onClick) => (
                    <Button authId={Permission[el]} onClick={onClick}>
                      转异常
                    </Button>
                  )}
                />
              );
            }
            case 'CancelOrder': {
              return (
                <CancelOrder
                  key="cancel"
                  authId={Permission[el]}
                  reload={getDetailScreen}
                  saleOrderIds={id ? [id] : undefined}
                />
              );
            }
            case 'Reshipment': {
              return (
                <Reshipment
                  key="reshipment"
                  authId={Permission[el]}
                  saleOrderId={id as string}
                  shopLogoUrl={formValues?.shopLogoUrl}
                  shopName={formValues?.shopName}
                  logisticsNo={formValues?.logisticsNo}
                  logisticsName={formValues?.logisticsName}
                  reload={getDetailScreen}
                />
              );
            }
            default: {
              return (
                <Button
                  authId={Permission[el]}
                  onClick={() => handleActions(el)}
                  key={el}
                >
                  {OrderActionTextMap[el]}
                </Button>
              );
            }
          }
        })}
      </Flex>
      <Form
        enableUnsavedWarning={false}
        className={styles.formContainer}
        labelWidth={88}
        form={form}
      >
        <Partition title="订单基本信息">
          <ConfigForm list={orderBaseInfoConfig} isShowAll proportion={3} />
        </Partition>
        <Partition title="留言/备注/旗帜">
          <ConfigForm
            list={getMessageRemarksFlagConfig}
            isShowAll
            proportion={1}
          />
        </Partition>
        <Partition
          title="买家信息"
          extraNode={
            <Flex gap={8}>
              {hasAuth &&
              !isNil(orderStatus) &&
              [
                OrderStatus.WaitPay,
                OrderStatus.WaitAudit,
                OrderStatus.Exception,
              ].includes(orderStatus as OrderStatus) &&
              !isNil(businessType) &&
              [1, 2, 3, 4, 6, 9, 12, 15].includes(businessType) ? (
                <Typography.Link onClick={handleEdit}>
                  {isEdit ? '保存' : '修改'}
                </Typography.Link>
              ) : null}
              <Typography.Link onClick={handleCopy}>
                复制收件人信息
              </Typography.Link>
            </Flex>
          }
        >
          <ConfigForm
            list={isEdit ? getEditBuyerInfoConfig : getReadOnlyBuyerInfoConfig}
            isShowAll
            proportion={3}
          />
        </Partition>
        <Partition title="订单商品">
          <ConfigForm list={getOrderGoodsConfig} isShowAll proportion={3} />
          <OrderGoodsInfo postAmount={formValues?.postAmount || 0} />
        </Partition>
        <Partition title="订单日志">
          <OrderOperateLog
            id={saleOrderId}
            operateModule={operateModule || ''}
            tableProps={{ scroll: { y: 200 } }}
            showReloadBtn
          />
        </Partition>
      </Form>
    </Spin>
  );
};
