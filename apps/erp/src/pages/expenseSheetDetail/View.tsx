import { BaseBillDetail } from '@/components/biz/baseBillDetail/BaseBillDetail';
import { BillTypeEnum } from '@slt/utils';

const View = () => {
  return <BaseBillDetail billType={BillTypeEnum['费用单']} type="view" />;
};

export default View;
