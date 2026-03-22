import { cloneDeep } from 'lodash-es';
import type {
  ControlInfo,
  ControlStyle,
  TransformPrintLanguageParams,
} from '../../types';
import { ControlType } from '../../constants';
import { retainNumberFourDecimal } from '@slt/base-utils';

const baseTop = 115;

/**快手
 *https://docs.qingque.cn/d/home/eZQA41D2h9LGUFaD26bC07e--?identityId=2GURVXDLT87#section=h.fspyixibo86k
 *https://docs.qingque.cn/d/home/eZQBvXHiBCgqBsV3HXRVNC6Yk?identityId=EqGyfV3eId#section=h.a5hg3u9zh64m
 */

export const transformLogisticsTemplateKS = (
  obj: TransformPrintLanguageParams,
) => {
  const { width, height, controlList } = obj;
  const newControlList = cloneDeep(controlList);

  /**未找到相关文档，多次调试找出规律;高度=1mm时，top值为114px,step=1*/
  const extraTop = retainNumberFourDecimal(baseTop - height);

  let xmlContent = `<layout id='CUSTOM_AREA' left='0' top='${extraTop}' width='${width}' height='${height}' splitable='true'>`;

  if (newControlList?.length) {
    newControlList.forEach((item, idx) => {
      const index = idx + 1;
      const { type } = item;
      switch (type) {
        case ControlType.Basic:
        case ControlType.Group:
          xmlContent += renderText({ item, index });
          break;
        case ControlType.CustomText:
          xmlContent += renderText({
            item,
            title: item.label,
            index,
          });
          break;
        case ControlType.Picture:
          xmlContent += renderPicture(item, index);
          break;
        default:
          break;
      }
    });
  }

  xmlContent += `</layout>`;

  return xmlContent.replace(/\n/g, '');
};

/**文本 */
const renderText = (obj: {
  item: ControlInfo;
  title?: string;
  index: number;
}) => {
  const { item, title, index } = obj;
  const { width, height, left, top } = item.style || {};
  return `<text width='${width}' height='${height}' left='${left}' top='${top}' style='zIndex:${index};${formatStyle(item.style)}'>
         ${title ? title : `<![CDATA[<%= _data.${item.value} %>]]>`}
      </text>
  `;
};

/**图片*/
const renderPicture = (item: ControlInfo, index: number) => {
  const { label, style } = item;
  const { width, height, left, top } = style || {};
  return `<image width='${width}' height='${height}' left='${left}' top='${top}' style='zIndex:${index}' src='${label}' allowFailure='true' />`;
};

/**格式化样式 */
const formatStyle = (obj: ControlStyle) => {
  const {
    fontFamily = 'SimSun',
    fontSize = 10,
    textAlign = 'left',
    fontWeight = 'normal',
    fontStyle = 'normal',
    textDecoration = 'none',
    opacity = 1,
  } = obj || {};
  /**透明度，快手最大值为255需换算 */
  const alpha = Math.round(Number(opacity) * 255);
  return `fontFamily:${fontFamily};fontSize:${fontSize}pt;align:${textAlign};alpha:${alpha};fontWeight:${fontWeight};fontItalic:${fontStyle === 'italic'};fontUnderline:${textDecoration === 'underline'};`;
};
