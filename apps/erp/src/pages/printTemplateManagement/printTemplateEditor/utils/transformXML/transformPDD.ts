import { cloneDeep } from 'lodash-es';
import { onMmToPx } from '@/utils/fnUtils';
import type {
  ControlInfo,
  ControlStyle,
  TransformPrintLanguageParams,
} from '../../types';
import { ControlType } from '../../constants';

/**
 * 拼多多
 * https://open.pinduoduo.com/application/document/browse?idStr=C4CD7938F68B0C7E
 */

export const transformLogisticsTemplatePDD = (
  obj: TransformPrintLanguageParams,
) => {
  const { width, height, controlList } = obj;
  const newControlList = cloneDeep(controlList);

  let xmlContent = `<?xml version='1.0' encoding='UTF-8'?>
  <page  left='0' top='0' width='${computeNumber(width)}' height='${computeNumber(height)}'>
  `;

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

  xmlContent += `</page>`;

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
  return `<text value='${title ? title : `<%=data.${item.value}%>`}' zIndex='${index}' width='${computeNumber(width)}' height='${computeNumber(height)}' left='${computeNumber(left)}' top='${computeNumber(top)}' ${formatStyle(item.style)}/>`;
};

/**图片*/
const renderPicture = (item: ControlInfo, index: number) => {
  const { label, style } = item;
  const { width, height, left, top } = style || {};
  return `<image value='${label}' zIndex='${index}' width='${computeNumber(width)}' height='${computeNumber(height)}' left='${computeNumber(left)}' top='${computeNumber(top)}' />`;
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
    opacity = 1, ////透明度，最大值为255需换算
  } = obj || {};

  return `fontFamily='${fontFamily}' fontWeight='${fontWeight}' fontStyle='${fontStyle}' textDecoration='${textDecoration}' align='${textAlign}' fontSize='${computeFontSize(fontSize)}' alpha='${Math.round(Number(opacity) * 255)}'`;
};

/**width、height、left、top扩大2.1倍*/
const computeNumber = (value: number) => {
  const newValue = onMmToPx(value);
  return Math.round(Number(newValue) * 2.1);
};

/**fontSize扩大2.1倍*/
const computeFontSize = (value: number) => {
  return Math.round(Number(value) * 2.1);
};
