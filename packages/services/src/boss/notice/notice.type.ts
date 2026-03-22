export interface AnnouncementSaveUpdateParams {
  id?: number;
  /** 是否自动推送 0：否，1：是 */
  autoPush?: number;
  /** 公告的详细内容 */
  content?: string;
  /** 推送页面类型 1：ERP 首页，2：市场首页 */
  pushPages?: number[];
  /** 是否定时推送 0：否，1：是 */
  scheduledPush?: boolean;
  /** 定时推送时间 */
  scheduledTime?: string;
  /** 公告标题 */
  title?: string;
  /** 公告类型 1：版本更新，2：系统公告 */
  type?: number;
}

export type ErpAnnouncementDTO = {
  id: number | string;
  /** 是否自动推送 0：否，1：是 */
  autoPopup?: number;
  /** 公告的详细内容 */
  content?: string;
  /** 创建人用户id */
  createUserId?: number;
  /** 创建人用户名 */
  createUserName?: string;
  /** 创建时间 */
  gmtCreate?: string;
  /** 修改时间 */
  gmtModified?: string;
  /** 最后修改人用户id */
  modifiedUserId?: number;
  /** 最后修改人用户名 */
  modifiedUserName?: string;
  /** 发布状态 0：待发布，1：已发布 */
  publishStatus?: number;
  /** 发布时间 */
  publishTime?: string;
  /** 发布人 */
  publishUser?: string;
  /** 推送页面类型 1：ERP 首页，2：市场首页 */
  pushPage?: string;
  /** 是否定时推送 0：否，1：是 */
  scheduledPush?: boolean;
  /** 定时推送时间 */
  scheduledTime?: string;
  /** 公告标题 */
  title?: string;
  /** 公告类型 1：版本更新，2：系统公告 */
  type?: number;
  /** 是否被查看 0：未查看 1：已查看 */
  viewed?: number;
};
