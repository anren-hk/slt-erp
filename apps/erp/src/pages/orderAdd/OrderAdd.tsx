import {
  Button,
  Col,
  ConfigForm,
  Flex,
  Form,
  Partition,
  Row,
} from '@slt/base-ui';
import useOrderAddFormConfig from './formConfig';
import { useOrderAdd } from './useOrderAdd';
import { CreateBusinessType, DeliveryType } from '@slt/utils';
import { useOneKeyFilling } from './useOneKeyFilling';
import { useOrderCopy } from './useOrderCopy';
import { GoodsInfoTable } from './components/GoodsInfoTable';
import { useRef } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import { AddressRecognition } from '@/components/biz';
import { type AddressCascaderRef } from '@slt/biz-ui';
import { usePreferentialAllocation } from './components/usePreferentialAllocation';

const OrderAdd = () => {
  const {
    form,
    isMutating,
    editableTableRef,
    createBusinessType,
    accountBalance,
    isDisabledPostAmount,
    handleCancel,
    storeMerchantId,
    handleSave,
    getUserPostAmount,
    onFormValuesChange,
    isCalcFreighting,
    merchantIdRef,
    total,
    getShopOptions,
    setCustomer,
    goodsListValidator,
  } = useOrderAdd();
  const {
    getOrderAddBaseInfoConfigs,
    getOrderAddSellerInfoConfigs,
    getOrderFinancialInfoConfigs,
  } = useOrderAddFormConfig({
    form,
    getShopOptions,
    setCustomer,
  });
  const { orderDetails, isLoading, logicLoading } = useOrderCopy(form);
  const { handleOneKeyFilling } = useOneKeyFilling(form);
  const addressCascaderRef = useRef<AddressCascaderRef>(null);
  const { setNewDiscounts } = usePreferentialAllocation(form);
  return (
    <Flex vertical>
      <Form
        autoFocusField
        form={form}
        id="orderAdd"
        labelAlign="right"
        className="mb-[48px]"
        labelWidth={88}
        loading={isLoading || isMutating}
        initialValues={{
          createBusinessType: CreateBusinessType['普通'],
          deliveryMethod: DeliveryType['物流'],
          saleOrderFinanceRequest: {
            usePrePayAmount: 0,
            purchaseRealPayAmount: 0,
            usePreReceiveAmount: 0,
          },
          ...orderDetails,
        }}
        onValuesChange={onFormValuesChange}
      >
        <Flex vertical gap={8}>
          <Partition title="基础信息">
            <ConfigForm
              proportion={4}
              isShowAll
              list={getOrderAddBaseInfoConfigs({ form })}
            />
          </Partition>
          <Partition title="买家信息">
            <Row>
              <Col span={18} className="px-xs">
                <ConfigForm
                  proportion={3}
                  isShowAll
                  list={getOrderAddSellerInfoConfigs({
                    form,
                    addressCascaderRef,
                  })}
                />
              </Col>
              <Col span={6} className="px-xs">
                <Form.Item name="aiAddress" wrapperCol={{ span: 24 }}>
                  <AddressRecognition
                    textAreaProps={{
                      style: { height: 88, minHeight: 88, maxHeight: 88 },
                    }}
                    updateCallback={(v) => {
                      form?.setFieldsValue({
                        receiveAddressRequest: {
                          receiverName: v.name,
                          receiverTel: v.tel,
                          receiverMobile: v.phone,
                          deliveryAddress: v.lastNode
                            ? [v.lastNode]
                            : undefined,
                          receiverAddress: v.detailAddress,
                        },
                      });
                      if (v.lastNode) {
                        addressCascaderRef?.current?.onManualTriggerEcho([
                          v.lastNode,
                        ]);
                      }
                    }}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Partition>
          <Partition title="商品信息">
            <Form.Item
              label={null}
              name="saleOrderDetailRequests"
              shouldUpdate={(
                prevValues: CommonRecord,
                nextValues: CommonRecord,
              ) => {
                if (
                  prevValues?.createBusinessType !==
                  nextValues?.createBusinessType
                ) {
                  form.setFieldsValue({
                    saleOrderDetailRequests: undefined,
                    saleOrderFinanceRequest: {
                      wholeDiscountAmount: 0,
                      finalDiscountAmount: 0,
                      postAmount: 0,
                      totalReceiveAmount: 0,
                      receiveAmount: 0,
                      usePreReceiveAmount: 0,
                      debtAmount: 0,
                      userPostAmount: 0,
                      purchasePayAmount: 0,
                      purchaseRealPayAmount: 0,
                      usePrePayAmount: 0,
                      leftPayAmount: 0,
                    },
                  });
                  return true;
                }
                return false;
              }}
              wrapperCol={{ flex: 1 }}
              rules={[
                {
                  validateTrigger: 'onSubmit',
                  validator: goodsListValidator,
                },
              ]}
            >
              <GoodsInfoTable
                editableTableRef={editableTableRef}
                id="saleOrderDetailRequests"
                storeMerchantId={storeMerchantId}
                total={total}
                isDisabledPostAmount={isDisabledPostAmount}
                getUserPostAmount={getUserPostAmount}
                isCalcFreighting={isCalcFreighting}
                merchantIdRef={merchantIdRef}
              />
            </Form.Item>
          </Partition>
          <Partition title="财务信息">
            <ConfigForm
              proportion={4}
              isShowAll
              list={getOrderFinancialInfoConfigs({
                createBusinessType,
                accountBalance,
                isDisabledPostAmount,
                handleOneKeyFilling,
                setNewDiscounts,
                total,
              })}
            />
          </Partition>
        </Flex>
        <Flex
          justify="end"
          gap={8}
          className="fixed bottom-0 left-[60px] right-0 z-50 border-t border-solid border-fill bg-white px-base py-xs"
        >
          <Button size="large" onClick={handleCancel}>
            取消
          </Button>
          <Button
            size="large"
            type="primary"
            onClick={handleSave}
            loading={isMutating || logicLoading}
          >
            保存
          </Button>
        </Flex>
      </Form>
    </Flex>
  );
};

export default OrderAdd;
