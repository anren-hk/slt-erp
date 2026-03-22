import { CombinationGoodsDetail } from './CombinationGoodsDetail';
import type { AddCombinationGoodsProps } from './types';

const AddCombinationGoods = (props: AddCombinationGoodsProps = {}) => {
  const { distributionType = '1' } = props;
  return (
    <CombinationGoodsDetail distributionType={distributionType} type="add" />
  );
};

export default AddCombinationGoods;
