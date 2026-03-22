import { AdvancePaymentBillForm } from '../advancePaymentBillAdd/AdvancePaymentBillForm';

/**
 * @name 新增预收款单
 */
const AdvanceReceivedBillAdd = () => {
  return <AdvancePaymentBillForm type="add" isAdvancePayment={false} />;
};

export default AdvanceReceivedBillAdd;
