import { ExceptionInputSelectModal } from '@/components/biz';
import { Flex, type IOption } from '@slt/base-ui';
import { SetAnomalyPriorityModal } from '../setAnomalyPriorityModal/SetAnomalyPriorityModal';

type Props = {
  value?: IOption[];
  onChange?: (value?: IOption[]) => void;
};

export const TransAnomalySelect = (props: Props) => {
  return (
    <Flex gap={4} align="center">
      <ExceptionInputSelectModal
        selectType="radio"
        queryTagParams={{ getAll: false }}
        {...props}
      />
      <SetAnomalyPriorityModal />
    </Flex>
  );
};
