import { isNil } from 'lodash-es';
import { Flex, TypographyV2 } from '@slt/base-ui';

type Props = {
  title: string;
  value?: string | number;
  icon: React.ReactNode;
  /**单位 */
  unit?: string;
};

export const StatisticsItem = (props: Props) => {
  const { title, value, icon, unit } = props;
  return (
    <Flex align="center" gap={4}>
      <div className="text-lg">{icon}</div>
      <TypographyV2.Text wrapClassName="!w-auto" className="!text-base">
        {title}
      </TypographyV2.Text>
      <TypographyV2.Text
        className="relative top-[-2px] !text-xl font-[500]"
        wrapClassName="!w-auto"
      >
        {!isNil(value) ? `${unit || ''}${value}` : '-'}
      </TypographyV2.Text>
    </Flex>
  );
};
