import { cloneDeep } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import type { TransformPrintLanguageParams } from '../../types';
import { ControlType, textAlignObj } from '../../constants';
import { onMmToPx } from '@/utils/fnUtils';
import { retainNumberFourDecimal } from '@slt/base-utils';

const baseTop = 500;
const step = 4;

/**
 * 京东无界
 * https://open.jdl.com/#/open-business-document/access-guide/157/54222
 */

export const transformLogisticsTemplateJDWJ = (
  obj: TransformPrintLanguageParams,
) => {
  const { width, height = 0, controlList } = obj;
  const newControlList = cloneDeep(controlList);

  /**未找到相关文档，多次调试找出规律;高度=1mm时，top值为490px,step=4*/
  const extraTop = retainNumberFourDecimal(baseTop - height * step);

  const items = newControlList.map((item, index) => {
    const { type, label, value, style } = item;
    const {
      width,
      height,
      left,
      top = 0,
      fontFamily = 'SimSun',
      fontSize = 10,
      textAlign = 'left',
      fontWeight = 'normal',
      fontStyle = 'normal',
      textDecoration = 'none',
      opacity = 1,
    } = style || {};

    return {
      index,
      id: uuidv4(),
      content: type === ControlType.CustomText ? label : `@{${value}}`, //字段信息
      type: type === ControlType.Picture ? 'image' : 'text',
      image: type === ControlType.Picture ? label : undefined, //图片url
      width: onMmToPx(width),
      height: onMmToPx(height),
      left: onMmToPx(left) + 10, //left统一增加10px
      top: retainNumberFourDecimal(onMmToPx(top) + extraTop), //top值需加上额外高度
      fontName: fontFamily,
      fontSize,
      fontWeight,
      fontStyle,
      textDecoration,
      alpha: Math.round(Number(opacity) * 255), //透明度，京东最大值为255需换算
      justifyContent: textAlignObj[textAlign as keyof typeof textAlignObj], //水平对齐
      alignItem: 'flex-start', //垂直对齐
      whiteSpace: 'pre-wrap',
      writingMode: 'lr',
      color: '#000000',
      backgroundColor: 'transparent',
    };
  });

  return JSON.stringify({
    width: `${width}mm`,
    height: `${height}mm`,
    left: '0.00cm',
    top: '0.00cm',
    backgroundColor: '#ffffff',
    pageFilter: 1,
    items,
  });
};
