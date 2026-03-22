import { useQuery } from '@slt/net-query';
import { messageCenterNoReadCount } from '@slt/services';

type Param = {
  messageTypeList?: string[];
  read?: boolean;
};

export const useMessageCenterNoReadCount = (param: Param) => {
  const { data, reload } = useQuery(messageCenterNoReadCount(param));

  return { data, reload };
};
