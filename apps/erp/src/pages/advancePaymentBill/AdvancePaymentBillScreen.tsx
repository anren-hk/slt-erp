import { BillTypeEnum } from '@slt/utils';
import { FinanceBill } from './financeBill/FinanceBill';

/**
 * @name 预付款单
 */
const AdvancePaymentBillScreen = () => {
  return <FinanceBill billType={BillTypeEnum['预付款单']} />;
};

export default AdvancePaymentBillScreen;
