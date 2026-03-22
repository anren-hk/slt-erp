import type { MessageCenterVO } from '@slt/services';

export type RightMenuKeys =
  | 'refresh'
  | 'fixTab'
  | 'close'
  | 'closeOthers'
  | 'closeRight'
  | 'closeAll';

export type NoticeList = MessageCenterVO & { checked?: boolean };

export type CountType = {
  messageTypeList?: string[];
  read?: boolean;
};
