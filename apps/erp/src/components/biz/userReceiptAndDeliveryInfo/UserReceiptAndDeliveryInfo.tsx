import { Form, Partition } from '@slt/base-ui';
import { v4 as uuidv4 } from 'uuid';
import { AddressEditableTable } from '../addressEditableTable/AddressEditableTable';

type Props = {
  userType: 'distributor' | 'supplier';
  wrapClassName?: string;
  /** 是否为详情页
   * @default false
   */
  isViewMode?: boolean;
  /** 寄件信息FormItem name
   * @default 'sendMailingInfoList'
   */
  deliveryInfoName?: string;
  /** 收件信息FormItem name
   * @default 'receiveMailingInfoList'
   */
  receiptInfoName?: string;
};

/** 供应商/分销商-收件、寄件信息 */
export const UserReceiptAndDeliveryInfo = (props: Props) => {
  const {
    userType,
    wrapClassName,
    isViewMode = false,
    deliveryInfoName = 'sendMailingInfoList',
    receiptInfoName = 'receiveMailingInfoList',
  } = props;

  return (
    <>
      <Partition id="deliveryInfo" title="寄件信息" className={wrapClassName}>
        <Form.Item
          name={deliveryInfoName}
          wrapperCol={{ span: 24 }}
          initialValue={[{ id: uuidv4() }]}
        >
          <AddressEditableTable
            tableId={`${userType}DeliveryInfoTable`}
            isViewMode={isViewMode}
          />
        </Form.Item>
      </Partition>
      <Partition id="receiptInfo" title="收件信息" className={wrapClassName}>
        <Form.Item
          name={receiptInfoName}
          wrapperCol={{ span: 24 }}
          initialValue={[{ id: uuidv4() }]}
        >
          <AddressEditableTable
            tableId={`${userType}ReceiptInfoTable`}
            isViewMode={isViewMode}
          />
        </Form.Item>
      </Partition>
    </>
  );
};
