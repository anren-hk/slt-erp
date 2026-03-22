import { BaseBillDetail } from '@/components/biz/baseBillDetail/BaseBillDetail';
import { BillTypeEnum } from '@slt/utils';

const Add = () => {
  return <BaseBillDetail billType={BillTypeEnum['费用单']} type="add" />;
};

export default Add;
