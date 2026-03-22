import { useOrderContext } from '../../context/PageContext';
import { OrderOperateLog } from '@/pages/afterSaleOrderManagement/components/orderOperateLog/OrderOperateLog';

export const OperateLog = () => {
  const { selectedRow } = useOrderContext();
  const { id } = selectedRow || {};

  return <OrderOperateLog id={id} />;
};
