import { cloneDeep } from 'lodash-es';
import type {
  ControlInfo,
  ControlStyle,
  TransformPrintLanguageParams,
} from '../../types';
import { ControlType } from '../../constants';
import { onPxToMm } from '@/utils/fnUtils';

/**
 * 微信小店
 * https://developers.weixin.qq.com/doc/channels/API/ewaybill/print_order.html
 * https://developers.weixin.qq.com/doc/channels/API/ewaybill/preview_order.html
 */

export const transformLogisticsTemplateWXSTORE = (
  obj: TransformPrintLanguageParams,
) => {
  const { controlList, width, height } = obj;
  const newControlList = cloneDeep(controlList);

  let htmlContent = `<div style='position:relative;top:0px;left:0px;'>
  <head><meta http-equiv='Content-Type' content='text/html;charset=utf-8' /></head>`;

  if (newControlList?.length) {
    newControlList.forEach((item, idx) => {
      const index = idx + 1;
      const { type } = item;
      switch (type) {
        case ControlType.Basic:
        case ControlType.Group:
          htmlContent += renderText({ item, index });
          break;
        case ControlType.CustomText:
          htmlContent += renderText({ item, title: item.label, index });
          break;
        case ControlType.Picture:
          htmlContent += renderPicture(item, index);
          break;
        default:
          break;
      }
    });
  }

  htmlContent += '</div>';

  return htmlContent.replace(/\n/g, '');
};

/**文本 */
const renderText = (obj: {
  item: ControlInfo;
  title?: string;
  index: number;
}) => {
  const { item, title, index } = obj;
  const { width, height, left, top } = item.style || {};
  return `<div style='width:${computeNumber(width)}px;height:${computeNumber(height)}px;left:${computeNumber(left)}px;top:${computeNumber(top)}px;position:relative;z-index:${index};${formatStyle(item.style)}'>${title ? title : `{{${item.value}}}`}</div>`;
};

/**图片*/
const renderPicture = (item: ControlInfo, index: number) => {
  const { label, style } = item;
  const { width, height, left, top } = style || {};
  return `<img src='${label}' style='width:${computeNumber(width)}px;height:${computeNumber(height)}px;left:${computeNumber(left)}px;top:${computeNumber(top)}px;position:relative;z-index:${index};'/>`;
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
  return `font-family:${fontFamily};font-size:${computeFontSize(fontSize)}px;font-weight:${fontWeight};font-style:${fontStyle};text-align:${textAlign};text-decoration:${textDecoration};opacity:${opacity};`;
};

/**width、height、left、top扩大10倍*/
const computeNumber = (value: number) => {
  return Math.round(Number(value) * 10);
};

/**fontSize扩大10倍*/
const computeFontSize = (value: number) => {
  const newValue = onPxToMm(value);
  return Math.round(Number(newValue) * 10);
};
