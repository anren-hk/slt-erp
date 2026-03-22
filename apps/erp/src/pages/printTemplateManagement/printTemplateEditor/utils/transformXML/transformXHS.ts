import { cloneDeep } from 'lodash-es';
import type { ControlStyle, TransformPrintLanguageParams } from '../../types';
import { ControlType, textAlignObj } from '../../constants';

/**小红书
 * https://open.xiaohongshu.com/document/developer/file/296
 * https://open.xiaohongshu.com/document/developer/file/297
 */

export const transformLogisticsTemplateXHS = (
  obj: TransformPrintLanguageParams,
) => {
  const { width, height, controlList } = obj;
  const newControlList = cloneDeep(controlList);

  const children = newControlList.map((item) => {
    const { type, label, value, style } = item;
    const { width, height, left, top = 0 } = style || {};

    const basic = {
      left,
      top,
      width,
      height,
    };
    const textSection = formatStyle(style);

    switch (type) {
      case ControlType.Basic:
      case ControlType.CustomText:
      case ControlType.Group:
        return {
          componentName: 'OnixBarleyElectronicText',
          props: {
            basic,
            textSection,
            contentSection: {
              value: type === ControlType.CustomText ? label : `#data.${value}`,
            },
          },
        };
      case ControlType.Picture:
        return {
          componentName: 'OnixBarleyElectronicImage',
          props: {
            basic,
            cover: {
              url: label,
            },
          },
        };
      default:
        break;
    }
  });

  return JSON.stringify({
    componentName: 'Page',
    size: `${width}x${height}`,
    children,
    isSplit: false,
  });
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

  //fontStyle和textDecoration不支持同时设置
  let newFontStyle = 'normal';
  if (fontStyle !== 'normal') {
    newFontStyle = fontStyle;
  } else if (textDecoration !== 'none') {
    newFontStyle = textDecoration;
  }

  return {
    fontFamily,
    fontSize,
    fontWeight,
    fontStyle: newFontStyle,
    fontJustifyContent: textAlignObj[textAlign as keyof typeof textAlignObj], //水平对齐,
    opacity: opacity * 10, //透明度扩大10倍
  };
};
