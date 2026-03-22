import { ChannelCodeEnum } from '../constants';
import type { ControlInfo, TransformPrintLanguageParams } from '../types';
import { transformLogisticsTemplateCN } from './transformXML/transformCN';
import { transformLogisticsTemplatePDD } from './transformXML/transformPDD';
import { transformLogisticsTemplateJDWJ } from './transformXML/transformJDWJ';
import { transformLogisticsTemplateWXSTORE } from './transformXML/transformWXSTORE';
import { transformLogisticsTemplateXHS } from './transformXML/transformXHS';
import { transformLogisticsTemplateKS } from './transformXML/transformKS';

/**自定义控件按top值升序排序 */
export const handleSortControlList = (controlList: ControlInfo[]) => {
  const newControlList = controlList?.sort((pre, next) => {
    const { top: preTop = 0 } = pre?.style || {};
    const { top: nextTop = 0 } = next?.style || {};
    return preTop - nextTop;
  });
  return controlList?.length ? JSON.stringify(newControlList) : undefined;
};

/**不同平台转xml */
export const transformXmlFn: {
  [key in ChannelCodeEnum]?: (obj: TransformPrintLanguageParams) => string;
} = {
  /**菜鸟 */
  [ChannelCodeEnum.CN]: transformLogisticsTemplateCN,
  /**抖音 */
  [ChannelCodeEnum.DY]: transformLogisticsTemplateCN,
  /**有赞 */
  [ChannelCodeEnum.YZ]: transformLogisticsTemplateCN,
  /**拼多多 */
  [ChannelCodeEnum.PDD]: transformLogisticsTemplatePDD,
  /**京东 */
  [ChannelCodeEnum.JDWJ]: transformLogisticsTemplateJDWJ,
  /**微信小店 */
  [ChannelCodeEnum.WXSTORE]: transformLogisticsTemplateWXSTORE,
  /**小红书 */
  [ChannelCodeEnum.XHS]: transformLogisticsTemplateXHS,
  /**快手 */
  [ChannelCodeEnum.KS]: transformLogisticsTemplateKS,
};
