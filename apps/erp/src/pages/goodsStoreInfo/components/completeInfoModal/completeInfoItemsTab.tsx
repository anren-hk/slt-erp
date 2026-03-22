import { Flex } from '@slt/base-ui';
import { CompleteInfoTable } from './CompleteInfoTable';
import type { DistributionOnlineItem } from '@slt/services';

interface Props {
  data: DistributionOnlineItem[];
}

export const CompleteInfoItemsTab = (props: Props) => {
  const { data } = props;

  return (
    <Flex className="h-full w-full">
      <CompleteInfoTable data={data ?? []} />
    </Flex>
  );
};
