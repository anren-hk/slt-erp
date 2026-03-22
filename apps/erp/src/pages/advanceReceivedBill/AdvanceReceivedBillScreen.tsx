import { BillTypeEnum } from '@slt/utils';
import { FinanceBill } from '../advancePaymentBill/financeBill/FinanceBill';

/**
 * @name 预收款单
 */
const AdvanceReceivedBillScreen = () => {
  return <FinanceBill billType={BillTypeEnum['预收款单']} />;
};

export default AdvanceReceivedBillScreen;
