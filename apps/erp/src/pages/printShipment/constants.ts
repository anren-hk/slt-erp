import { OrderStatus } from '@/pages/order/orderManagement/constants';
import { enumToOptions } from '@slt/utils';

/**订单状态 */
export const orderStatusOptions = [
  {
    label: '发货中',
    value: OrderStatus.Delivering,
  },
  {
    label: '已发货',
    value: OrderStatus.Delivered,
  },
];

/**打印状态 */
export enum PrintStatusEnum {
  '已打印' = 1,
  '未打印' = 2,
}
export const printStatusOptions = enumToOptions(PrintStatusEnum);
