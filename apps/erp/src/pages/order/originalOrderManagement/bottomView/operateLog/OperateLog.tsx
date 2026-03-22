import { routerMap } from '@/router/routerMap';
import { useOriginalOrderContext } from '../../context/PageContext';
import { OrderOperateLog } from '@/pages/order/components/orderOperateLog/OrderOperateLog';

export const OperateLog = () => {
  const { selectedRow } = useOriginalOrderContext();
  const { id } = selectedRow || {};

  return (
    <OrderOperateLog
      id={id}
      operateModule={routerMap.originalOrderManagement.name}
    />
  );
};
