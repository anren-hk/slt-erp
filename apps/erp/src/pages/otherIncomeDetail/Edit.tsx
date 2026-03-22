import { BaseBillDetail } from '@/components/biz/baseBillDetail/BaseBillDetail';
import { BillTypeEnum } from '@slt/utils';

const Edit = () => {
  return <BaseBillDetail billType={BillTypeEnum['其他收入单']} type="edit" />;
};

export default Edit;
