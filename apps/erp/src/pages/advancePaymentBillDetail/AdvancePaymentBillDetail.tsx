import { useTabSearchParams } from '@/store/system';
import { AdvancePaymentBillForm } from '../advancePaymentBillAdd/AdvancePaymentBillForm';

/**
 * @name 预付款单详情
 */
const AdvancePaymentBillDetail = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <AdvancePaymentBillForm isAdvancePayment type="view" echoId={id} />;
};

export default AdvancePaymentBillDetail;
