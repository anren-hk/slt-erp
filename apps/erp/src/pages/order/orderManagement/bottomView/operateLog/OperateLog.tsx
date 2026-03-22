import { useOrderContext } from '../../context/PageContext';
import { OrderOperateLog } from '../../../components/orderOperateLog/OrderOperateLog';
import { routerMap } from '@/router/routerMap';

export const OperateLog = () => {
  const { selectedRow } = useOrderContext();
  const { id } = selectedRow || {};

  return (
    <OrderOperateLog id={id} operateModule={routerMap.orderManagement.name} />
  );
};
