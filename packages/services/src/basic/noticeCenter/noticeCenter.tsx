import type {
  MessageCenterQuery,
  MessageCenterTypeUnreadCount,
  MessageCenterVO,
} from './noticeCenter.type';
import type { YTRequest } from '@slt/net';

/**分页展示 */
export const messageCenterPage = (
  data: MessageCenterQuery,
): YTRequest<{
  list: MessageCenterVO[];
  page: number;
  pageSize: number;
  total: number;
  totalPage: number;
  unReadCount: number;
}> => {
  return {
    url: '/basic/message/center/page',
    data,
  };
};

/**标记已读 */
export const messageCenterRead = (data: {
  ids: string;
  source?: number;
}): YTRequest<boolean> => {
  return {
    url: '/basic/message/center/read',
    data,
  };
};

/**批量标记已读和一键已读 */
export const messageCenterOneKeyRead = (data: {
  messageTypeList: string[];
}): YTRequest<boolean> => {
  return {
    url: '/basic/message/center/one/key/read',
    data,
  };
};

/**获取消息未读数量 */
export const messageCenterNoReadCount = (data: {
  type?: number;
  read?: boolean;
}): YTRequest<number> => {
  return {
    url: '/basic/message/center/count',
    data,
  };
};

/**消息类型增加未读消息数量统计 */
export const basicMessageCenterTypeUnreadCount = (): YTRequest<
  MessageCenterTypeUnreadCount[]
> => {
  return {
    url: '/basic/message/center/type/unread/count',
  };
};
