import { Tag } from '@slt/base-ui';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';

type Props = { stock?: number | string };

const StockTag = ({ stock }: Props) => {
  const stockLabel = useMemo(() => {
    if (isNil(stock)) {
      return '-';
    }

    const parsedStock = Number(stock);

    if (!Number.isFinite(parsedStock)) {
      return '-';
    }

    if (parsedStock < 0) {
      return 0;
    }

    return parsedStock;
  }, [stock]);

  return (
    <Tag className="mr-0" color="#a0a0a0">
      库存{stockLabel}
    </Tag>
  );
};

export default StockTag;
