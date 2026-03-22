/**授权类型 */
export enum AuthType {
  /**订购服务授权 */
  OrderServicesAuth = '1',
  /**直接授权 */
  DirectAuth = '2',
  /**输入信息授权 */
  InputAuth = '3',
  /**无需授权 */
  NotRequireAuth = '4',
}

/**平台LOGO字段名 */
export const platformLogoUrlName = 'platformLogoUrl';
