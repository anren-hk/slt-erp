/***平台类型 */
import { PlatformTypeEnum } from '../constants/enum';
export const PlatformInfoMap: {
  [key in PlatformTypeEnum]?: string;
} = {
  [PlatformTypeEnum.线下]: '',
  [PlatformTypeEnum.奇门]: '',
  [PlatformTypeEnum.淘宝]: 'https://detail.tmall.com/item.htm?id={id}',
  [PlatformTypeEnum.天猫]: 'https://detail.tmall.com/item.htm?id={id}',
  [PlatformTypeEnum.京东]: 'https://item.jd.com/{id}.html',
  [PlatformTypeEnum.拼多多]:
    'https://mms.pinduoduo.com/goods/goods_detail?goods_id={id}&origin_type=604',
  [PlatformTypeEnum.抖音]:
    'https://haohuo.jinritemai.com/ecommerce/trade/detail/index.html?id={id}',
  [PlatformTypeEnum.快手]:
    'https://app.kwaixiaodian.com/merchant/shop/detail?id={id}',
  [PlatformTypeEnum.有赞]: '',
  [PlatformTypeEnum.小红书]: 'https://www.xiaohongshu.com/goods-detail/{id}',
  [PlatformTypeEnum.快团团]: '',
  [PlatformTypeEnum.视频号小店]: '',
  [PlatformTypeEnum.孔夫子]: '',
};
