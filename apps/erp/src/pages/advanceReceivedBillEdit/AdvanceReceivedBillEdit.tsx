import { useTabSearchParams } from '@/store/system';
import { AdvancePaymentBillForm } from '../advancePaymentBillAdd/AdvancePaymentBillForm';

/**
 * @name 编辑预收款单
 */
const AdvanceReceivedBillEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return (
    <AdvancePaymentBillForm isAdvancePayment={false} type="edit" echoId={id} />
  );
};

export default AdvanceReceivedBillEdit;
