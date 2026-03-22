import { BaseBillDetail } from '@/components/biz/baseBillDetail/BaseBillDetail';
import { BillTypeEnum } from '@slt/utils';

const View = () => {
  return <BaseBillDetail billType={BillTypeEnum['其他收入单']} type="view" />;
};

export default View;
