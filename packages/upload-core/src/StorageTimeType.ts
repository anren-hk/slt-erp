export enum StorageTimeType {
  /**
   * 1天
   * @deprecated 已废止，当前只支持 15 天和永久
   */
  OneDay = 1,
  /**
   * 7天
   * @deprecated 已废止，当前只支持 15 天和永久
   */
  SevenDays = 7,
  /**
   * 10天
   * @deprecated 已废止，当前只支持 15 天和永久
   */
  TenDays = 10,
  /**
   * 15天，支持未登录调用
   */
  FifteenDays = 15,
  /**
   * 30天
   * @deprecated 已废止，当前只支持 15 天、90 天和永久
   */
  ThirtyDays = 30,
  /**ss
   * 90天，目前只支持登录后调用
   */
  NinetyDays = 90,
  /**
   * 365天
   * @deprecated 已废止，当前只支持 15 天、90 天和永久
   */
  ThreeHundredSixtyFiveDays = 365,
  /**
   * 720天
   * @deprecated 已废止，当前只支持 15 天和永久
   */
  SevenHundredTwentyDays = 720,
  /**
   * 永久，支持未登录调用
   */
  Permanent = 10000,
}
