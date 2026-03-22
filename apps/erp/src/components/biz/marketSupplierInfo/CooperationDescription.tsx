import { Flex, IconFont } from '@slt/base-ui';
import type { DistributionMallVO } from '@slt/services';
import { ViewCoopModal } from '../marketAnnouncement/ViewCoopModal';

export const CooperationDescription = (props: {
  data?: DistributionMallVO;
}) => {
  const { data } = props;
  return (
    <ViewCoopModal
      mallInfo={data}
      trigger={(showModal) => (
        <Flex gap={6} align="center" onClick={showModal}>
          <IconFont type="icon-hezuo" />
          <Flex>合作说明</Flex>
        </Flex>
      )}
      modalProps={{ maskArea: 'body' }}
    />
  );
};
