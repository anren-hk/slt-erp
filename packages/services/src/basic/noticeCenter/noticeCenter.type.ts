export type MessageCenterQuery = {
  /**
   * 是否已读
   */
  read?: boolean;
  /**
   * 消息类型
   */
  messageType?: number;
  page?: number;
  pageSize?: number;
  messageTypeList?: string[];
};

export type MessageCenterVO = {
  /**
   * 创建时间
   */
  gmtCreate?: string;
  id?: string;
  /**
   * 消息内容
   */
  messageContent?: string;
  /**
   * 消息来源主键id数组
   */
  messageResourceIdArr?: string;
  /**
   * 消息标题
   */
  messageTitle?: number;
  /**
   * 消息标题desc
   */
  messageTitleDesc?: string;
  /**
   * 消息类型
   */
  messageType?: number;
  /**
   * 消息类型desc
   */
  messageTypeDesc?: string;
  /**
   * 消息来源 searchKeyList
   */
  searchKeyList?: string[];
  /**
   * 跳转页面
   */
  skipPage?: number;
  /**
   * 跳转页面desc
   */
  skipPageDesc?: string;
  /**消息状态 */
  read?: boolean;
};

/**  */
export type MessageCenterTypeUnreadCount = {
  /**消息类型-数字*/
  type: number;
  /**消息类型-文本*/
  typeText: string;
  /**消息类型-未读数量 */
  unreadCount: number;
};
