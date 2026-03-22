import { AdjustmentBillForm } from '../adjustmentBillAdd/adjustmentBillForm/AdjustmentBillForm';
import { useTabSearchParams } from '@/store/system';

/** 调账单详情 */
const AdjustmentBillDetail = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <AdjustmentBillForm type="detail" echoId={id} />;
};

export default AdjustmentBillDetail;
