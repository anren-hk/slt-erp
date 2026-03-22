import { AdjustmentBillForm } from '../adjustmentBillAdd/adjustmentBillForm/AdjustmentBillForm';
import { useTabSearchParams } from '@/store/system';

/** 编辑调账单 */
const AdjustmentBillEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <AdjustmentBillForm type="edit" echoId={id} />;
};

export default AdjustmentBillEdit;
