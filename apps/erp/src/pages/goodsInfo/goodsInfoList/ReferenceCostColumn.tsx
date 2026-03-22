import { TypographyV2 } from '@slt/base-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { PLACEHOLDER } from '@slt/utils';
import { isPlainObject } from 'lodash-es';

type ReferenceCostColumProps = {
  text: string | BasicGoodsPageSkuDTO;
  record: BasicGoodsPageSkuDTO;
  hoveredRowId?: string;
  getEditCostPriceModal: (record: BasicGoodsPageSkuDTO) => JSX.Element | null;
};

export const ReferenceCostColumn = (props: ReferenceCostColumProps) => {
  const { text, record, hoveredRowId, getEditCostPriceModal } = props;

  if (!text) {
    const { referenceCost, id } = record || {};
    return (
      <TypographyV2.Text>
        {referenceCost || PLACEHOLDER}
        {id === hoveredRowId ? getEditCostPriceModal(record) : null}
      </TypographyV2.Text>
    );
  } else {
    if (typeof text === 'string' || typeof text === 'number') {
      const { id } = record || {};
      return (
        <TypographyV2.Text>
          {text || PLACEHOLDER}
          {id === hoveredRowId ? getEditCostPriceModal(record) : null}
        </TypographyV2.Text>
      );
    } else if (isPlainObject(text)) {
      const { referenceCost, id } = text || {};
      return (
        <TypographyV2.Text>
          {referenceCost || PLACEHOLDER}
          {id === hoveredRowId ? getEditCostPriceModal(text) : null}
        </TypographyV2.Text>
      );
    }
  }
};
