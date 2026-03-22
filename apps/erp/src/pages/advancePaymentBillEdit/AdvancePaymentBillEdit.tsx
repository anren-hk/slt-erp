import { useTabSearchParams } from '@/store/system';
import { AdvancePaymentBillForm } from '../advancePaymentBillAdd/AdvancePaymentBillForm';

/**
 * @name 编辑预付款单
 */
const AdvancePaymentBillEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <AdvancePaymentBillForm isAdvancePayment type="edit" echoId={id} />;
};

export default AdvancePaymentBillEdit;
