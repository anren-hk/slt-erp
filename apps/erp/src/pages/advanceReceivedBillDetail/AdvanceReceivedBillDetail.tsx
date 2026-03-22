import { useTabSearchParams } from '@/store/system';
import { AdvancePaymentBillForm } from '../advancePaymentBillAdd/AdvancePaymentBillForm';

/**
 * @name 预收款单详情
 */
const AdvanceReceivedBillDetail = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return (
    <AdvancePaymentBillForm isAdvancePayment={false} type="view" echoId={id} />
  );
};

export default AdvanceReceivedBillDetail;
