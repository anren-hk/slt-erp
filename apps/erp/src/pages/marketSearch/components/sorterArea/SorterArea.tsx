import { SortQuery, type SortQueryProps } from '@slt/base-ui';

type SorterAreaProps = {
  onChange?: SortQueryProps['onChange'];
};

export const SorterArea = (props: SorterAreaProps) => {
  const { onChange } = props;

  return (
    <div style={{ width: '100%', backgroundColor: '#fff', padding: '16px' }}>
      <SortQuery
        options={[
          { type: 'once', text: '最新上架', field: 'listTime' },
          {
            type: 'switch',
            text: '定价',
            field: 'pricingPrice',
          },
        ]}
        onChange={(sortData) => {
          onChange?.(sortData);
        }}
      />
    </div>
  );
};
