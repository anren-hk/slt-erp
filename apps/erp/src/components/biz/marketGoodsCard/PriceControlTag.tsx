import { Tag } from '@slt/base-ui';
import { ControlPriceDetailModal } from '../commodityPriceControl/controlPriceDetailModal/ControlPriceDetailModal';
import { basicGoodsPriceControlDetailByIdV2 } from '@slt/services';

type Props = {
  platformDistributionSpuId: string;
  isProvider?: boolean;
  inMall?: boolean;
};

export const PriceControlTag = (props: Props) => {
  const { platformDistributionSpuId, isProvider, inMall = true } = props;

  return (
    <span className="cursor-pointer" onClick={(e) => e.stopPropagation()}>
      <ControlPriceDetailModal
        modalProps={{ maskArea: 'body' }}
        label="商品"
        id={platformDistributionSpuId}
        trigger={
          <span style={{ marginLeft: 8 }}>
            <Tag color="error">控价</Tag>
          </span>
        }
        apiHandler={basicGoodsPriceControlDetailByIdV2}
        isProvider={isProvider}
        inMall={inMall}
      />
    </span>
  );
};
