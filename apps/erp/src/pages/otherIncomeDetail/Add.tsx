import { BaseBillDetail } from '@/components/biz/baseBillDetail/BaseBillDetail';
import { BillTypeEnum } from '@slt/utils';

const Add = () => {
  return <BaseBillDetail billType={BillTypeEnum['其他收入单']} type="add" />;
};

export default Add;
