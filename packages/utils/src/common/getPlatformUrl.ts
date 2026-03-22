import { PlatformInfoMap } from '../types/platformType';
import type { PlatformTypeEnum } from '../constants/enum';
import { OrderSourceTypeEnum } from '../constants/enum';
/***
 * @description 根据平台类型和商品id获取商品链接
 * @param srcChannel 订单来源
 * @param platform 平台类型
 * @param id 商品id
 * @returns 商品链接
 */
export function getPlatformUrl(
  srcChannel: OrderSourceTypeEnum,
  platform: PlatformTypeEnum,
  id: string,
) {
  let url = '';
  if (srcChannel === OrderSourceTypeEnum['平台下载'] && platform) {
    const linkFormat = PlatformInfoMap[platform];

    if (linkFormat) {
      url = linkFormat.replace('{id}', id) || '';
    }
  }
  return url;
}
