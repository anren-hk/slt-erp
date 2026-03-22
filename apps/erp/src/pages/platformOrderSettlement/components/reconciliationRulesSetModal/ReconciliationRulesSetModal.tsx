import { authIdsMap } from '@/constants/authIds';
import {
  Alert,
  ApiSelect,
  Button,
  Flex,
  Form,
  Input,
  Modal,
  Typography,
} from '@slt/base-ui';
import { stockPlatformBillCategoryQuery } from '@slt/services';
import { forwardRef, useImperativeHandle } from 'react';
import type {
  ReconciliationRulesSetModalProps,
  ReconciliationRulesSetModalRef,
} from './ReconciliationRulesSetModal.type';
import { useReconciliationRulesSetModal } from './useReconciliationRulesSetModal';

export const ReconciliationRulesSetModal = forwardRef<
  ReconciliationRulesSetModalRef,
  ReconciliationRulesSetModalProps
>((props, ref) => {
  const { form, modalRef, loading, platforms, handleInit, handleFinish } =
    useReconciliationRulesSetModal(props);

  useImperativeHandle(ref, () => ({
    showModal: () => {
      modalRef.current?.onOpen();
      void handleInit();
    },
  }));

  return (
    <Modal
      type="edit"
      title="对账规则设置"
      ref={modalRef}
      confirmLoading={loading}
      size="m"
      trigger={
        <Button
          authId={authIdsMap.platformOrderSettlement.setRules}
          onClick={handleInit}
        >
          对账规则设置
        </Button>
      }
      onOk={() => form.submit()}
    >
      <Alert
        type="info"
        message={
          <Flex vertical>
            <Typography.Text>
              1、设置每个平台的账单金额取值方式，设置后当订单类型=销售时，会用账单金额与订单金额做核对，如果相等即对账成功；当订单类型=售后时，会用账单金额与售后金额做核对，相等即对账成功
            </Typography.Text>
            <Typography.Text>
              2、保存对账规则后，系统会按照最新的对账规则更新所有未核销订单及售后单的账单金额
            </Typography.Text>
          </Flex>
        }
      />
      <Form
        enableUnsavedWarning={false}
        form={form}
        className="mt-md"
        onFinish={handleFinish}
      >
        <Form.List name="rules">
          {() => (
            <>
              {platforms.map(
                ({ name, platformBillType, platformType }, idx) => {
                  return (
                    <Flex
                      vertical
                      key={platformBillType}
                      className="mb-lg pr-sm"
                    >
                      <Form.Item name="platformBillType" hidden>
                        <Input />
                      </Form.Item>
                      <Typography.Text className="mb-xs">{`${idx + 1}、${name}`}</Typography.Text>
                      <Flex gap={24} align="center" className="mb-sm w-full">
                        <Typography.Text>订单类型=销售时</Typography.Text>
                        <Flex align="center" gap={6} flex={1}>
                          <Typography.Text>账单金额=</Typography.Text>
                          <Form.Item
                            name={[idx, 'saleList']}
                            style={{ marginBottom: 0 }}
                            className="flex-1"
                          >
                            <ApiSelect
                              searchKey="categoryName"
                              mode="multiple"
                              labelInValue
                              fieldNames={{
                                label: 'categoryName',
                                value: 'id',
                              }}
                              params={{ platformType, platformBillType }}
                              request={stockPlatformBillCategoryQuery}
                            />
                          </Form.Item>
                          <Typography.Text>合计值</Typography.Text>
                        </Flex>
                      </Flex>
                      <Flex gap={24} align="center" className="w-full">
                        <Typography.Text>订单类型=售后时</Typography.Text>
                        <Flex align="center" gap={6} flex={1}>
                          <Typography.Text>账单金额=</Typography.Text>
                          <Form.Item
                            name={[idx, 'afterSaleList']}
                            style={{ marginBottom: 0 }}
                            className="flex-1"
                          >
                            <ApiSelect
                              searchKey="categoryName"
                              mode="multiple"
                              labelInValue
                              fieldNames={{
                                label: 'categoryName',
                                value: 'id',
                              }}
                              params={{ platformType, platformBillType }}
                              request={stockPlatformBillCategoryQuery}
                            />
                          </Form.Item>
                          <Typography.Text>合计值</Typography.Text>
                        </Flex>
                      </Flex>
                    </Flex>
                  );
                },
              )}
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
});
