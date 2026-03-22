import {
  Button,
  ConfigForm,
  EditableTable,
  Flex,
  Form,
  IconFont,
  Modal,
  Partition,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import type { ConfirmReceiptProps } from '../../types';
import { deliveryRecordColumns } from '../../utils/constants';
import { useConfirmReceipt } from '../../hooks/useConfirmReceipt';
import { getConfirmReceiptInfoConfigs } from '../../utils/formConfig';
import dayjs from 'dayjs';
import type { LegacyRef } from 'react';

const { Text, Title } = Typography;

const DeliveryRecordTitle = (
  <Title level={4} className="align-">
    发货记录
    <Text className="pl-xs font-regular text-text-quaternary">
      此处仅展示为收货完成的发货记录，请根据发货记录收货
    </Text>
  </Title>
);

const ConfirmReceiptTitle = (
  <Title level={4}>
    收货信息
    <Text className="pl-xs font-regular text-text-quaternary">
      确认收货后，会自动生成采购入库单
    </Text>
  </Title>
);

/** 确认收货弹窗 */
export const ConfirmReceiptModal = (props: ConfirmReceiptProps) => {
  const {
    isBtn,
    editTableRef,
    modalVisible,
    setModalVisible,
    dataSource,
    form,
    confirmReceipt,
    isMutating,
    onRowDataChange,
    orderNum,
    deliveryNum,
    receiptNum,
    unReceiptNum,
    handleCancel,
  } = useConfirmReceipt(props);

  return (
    <Modal
      title="确认收货"
      type="edit"
      size="xl"
      confirmLoading={isMutating}
      open={modalVisible}
      onOk={() => form.submit()}
      onCancel={handleCancel}
      trigger={
        isBtn ? (
          <Button
            type="primary"
            size="large"
            onClick={() => setModalVisible(true)}
            authId={{ authId: '2225', authType: 'hidden' }}
          >
            确认收货
          </Button>
        ) : (
          <Typography.Link onClick={() => setModalVisible(true)} authId="2225">
            确认收货
          </Typography.Link>
        )
      }
    >
      <Flex vertical>
        <Flex
          className="mx-sm bg-fill-secondary p-sm"
          style={{ borderRadius: 4 }}
          align="center"
        >
          <Flex className="mr-lg" align="center">
            <IconFont type="icon-icon_caigou" className="mr-xxs text-lg" />
            <Text className="text-sm">订单数量</Text>
            <Text className="ml-xxs text-lg font-strong">{orderNum}</Text>
          </Flex>
          <Flex className="mr-lg" align="center">
            <IconFont type="icon-fahuo" className="mr-xxs text-lg" />
            <Text className="text-sm">已发货数量</Text>
            <Text className="ml-xxs text-lg font-strong">{deliveryNum}</Text>
          </Flex>
          <Flex className="mr-lg" align="center">
            <IconFont type="icon-shouhuo" className="mr-xxs text-lg" />
            <Text className="text-sm">已收货数量</Text>
            <Text className="ml-xxs text-lg font-strong">{receiptNum}</Text>
          </Flex>
          <Flex className="mr-lg" align="center">
            <IconFont type="icon-weishouhuo" className="mr-xxs text-lg" />
            <Text className="text-sm">未收货数量</Text>
            <Text className="ml-xxs text-lg font-strong">{unReceiptNum}</Text>
          </Flex>
        </Flex>
        <Partition title={DeliveryRecordTitle} className="py-base">
          <EditableTable
            id="1745387554443"
            rowKey="id"
            ref={editTableRef as unknown as LegacyRef<RcTableReference>}
            showIndex
            resizableHeader
            pagination={false}
            columns={deliveryRecordColumns}
            dataSource={dataSource}
            handleSave={onRowDataChange}
          />
        </Partition>
        <Partition title={ConfirmReceiptTitle}>
          <Form
            enableUnsavedWarning={false}
            form={form}
            onFinish={confirmReceipt}
            initialValues={{
              receiveTime: dayjs(),
            }}
          >
            <ConfigForm
              proportion={3}
              isShowAll
              list={getConfirmReceiptInfoConfigs()}
            />
          </Form>
        </Partition>
      </Flex>
    </Modal>
  );
};
