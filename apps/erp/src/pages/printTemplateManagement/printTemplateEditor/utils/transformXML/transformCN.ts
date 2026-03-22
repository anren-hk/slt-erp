import { cloneDeep } from 'lodash-es';
import { retainNumberFourDecimal } from '@slt/base-utils';
import type {
  ControlInfo,
  ControlStyle,
  TransformPrintLanguageParams,
} from '../../types';
import { ChannelCodeEnum, ControlType } from '../../constants';

/**菜鸟、抖音、有赞基本通用,存在一些细微差别
 * 菜鸟云打印标记语言规范(CNPL)
 * https://support-cnkuaidi.taobao.com/doc.htm?spm=a219a.7386653.0.0.318b669a4KAfx8#?docId=107047&docType=1
 * https://support-cnkuaidi.taobao.com/doc.htm?spm=a219a.7386653.0.0.318b669a4KAfx8#?docId=107014&docType=1
 */

/**物流打印模板转菜鸟云打印标记语言 */
export const transformLogisticsTemplateCN = (
  obj: TransformPrintLanguageParams,
) => {
  const { channelCode, width, height, controlList } = obj;
  const newControlList = cloneDeep(controlList);

  let xmlContent = `<?xml version='1.0' encoding='UTF-8'?>
    <layout ${channelCode === ChannelCodeEnum.CN ? "xmlns='http://cloudprint.cainiao.com/print'" : ''} id='CUSTOM_AREA' left='0' top='0' width='${width}' height='${height}' splitable='true'>
    `;

  if (newControlList?.length) {
    newControlList.forEach((item, idx) => {
      const index = idx + 1;
      const { type } = item;
      switch (type) {
        case ControlType.Basic:
        case ControlType.Group:
          xmlContent += renderText({ item, index, channelCode });
          break;
        case ControlType.CustomText:
          xmlContent += renderText({
            item,
            title: item.label,
            index,
            channelCode,
          });
          break;
        case ControlType.Picture:
          xmlContent += renderPicture({ item, index, channelCode });
          break;
        default:
          break;
      }
    });
  }

  xmlContent += `</layout>`;

  return xmlContent.replace(/\n/g, '');
};

/**其他打印模板转菜鸟云打印标记语言 */
export const transformCustomTemplateCN = (
  obj: TransformPrintLanguageParams,
) => {
  const { width, height, controlList } = obj;
  const newControlList = cloneDeep(controlList);
  let xmlContent = `<page xmlns='http://cloudprint.cainiao.com/print' 
  xmlns:xsi='http://www.w3.org/2001/XMLSchema-instance' 
  xsi:schemaLocation='http://cloudprint.cainiao.com/print http://cloudprint-docs-resource.oss-cn-shanghai.aliyuncs.com/lpml_schema.xsd'  
  xmlns:editor='http://cloudprint.cainiao.com/schema/editor' width='${width}' height='${height}' splitable='true'>`;

  if (newControlList?.length) {
    let hasTable = false;
    let tableExtraTop = 0;
    let tableExtraLeft = 0;

    newControlList.forEach((item, idx) => {
      const index = idx + 1;
      const { type, style } = item;
      const { height = 0, left = 0, top = 0 } = style || {};
      /**
       * 表格后面的元素需要相对于表格定位，所以：
       * 表格后面的元素left值需减去表格距左边距离；
       * 表格后面的元素top值需减去表格的高度+表格距顶部距离;
       */
      if (type === ControlType.Table) {
        hasTable = true;
        tableExtraLeft = left;
        tableExtraTop = retainNumberFourDecimal(height + top);
      } else {
        item.style.left = retainNumberFourDecimal(left - tableExtraLeft);
        item.style.top = retainNumberFourDecimal(top - tableExtraTop);
      }

      switch (type) {
        case ControlType.Basic:
          xmlContent += renderText({ item, index });
          break;
        case ControlType.CustomText:
          xmlContent += renderText({ item, title: item.label, index });
          break;
        case ControlType.Picture:
          xmlContent += renderPicture({ item, index });
          break;
        case ControlType.Table:
          xmlContent += renderTable(item, index);
          break;
        default:
          break;
      }
    });

    xmlContent += hasTable ? '</layout></layout>' : '';
  }

  xmlContent += '</page>';

  return xmlContent.replace(/\n/g, '');
};

/**文本 */
const renderText = (obj: {
  item: ControlInfo;
  title?: string;
  index: number;
  channelCode?: ChannelCodeEnum;
}) => {
  const { item, title, index, channelCode } = obj;
  const { width, height, left = 0, top } = item.style || {};
  /**有赞-left值增加1mm */
  const newLeft = channelCode === ChannelCodeEnum.YZ ? left + 1 : left;

  return `<layout width='${width}' height='${height}' left='${newLeft}' top='${top}' style='overflow:visible;zIndex:${index}'>
      <text width='${width}' height='${height}' style='${formatStyle(item.style, channelCode)}'>
         ${title ? title : `<![CDATA[<%= _data.${item.value} %>]]>`}
      </text>
  </layout>
  `;
};

/**图片*/
const renderPicture = (obj: {
  item: ControlInfo;
  index: number;
  channelCode?: ChannelCodeEnum;
}) => {
  const { item, index, channelCode } = obj;
  const { label, style } = item;
  const { width, height, left = 0, top } = style || {};
  /**有赞-left值增加1mm */
  const newLeft = channelCode === ChannelCodeEnum.YZ ? left + 1 : left;

  return `<layout width='${width}' height='${height}' left='${newLeft}' top='${top}' style='overflow:visible;zIndex:${index}'>
    <image allowFailure='true'>
      <![CDATA[${label}]]>
    </image>
  </layout>`;
};

/**表格*/
const renderTable = (item: ControlInfo, index: number) => {
  const { style, header, body } = item;
  const { width, left, top } = style || {};
  return `<layout orientation='vertical' left='${left}' top='${top}' style='overflow:visible;zIndex:${index}'>
    <table width='${width}'> 
    <tr>
          ${header
      ?.map((item) => {
        return `<th width='${item?.style?.width}' style='padding:2'>
              <text style='valign:middle;${formatStyle(item.style)}'><![CDATA[${item.reName || item.label}]]></text>
    </th>`;
      })
      .join('')}
  </tr>
   <%for (var i = 0; i < _data.goodsList.length; i++)
   {%>
   <tr>
     ${body
      ?.map((item) => {
        return `<td width='${item?.style?.width}' style='padding:2'>
             <text style='valign:middle;${formatStyle(item.style)}'><![CDATA[<%= _data.goodsList[i].${item.value} %>]]></text>
    </td>`;
      })
      .join('')}
  </tr>
  <%}
  %>
  </table> 
  <layout style='overflow:visible'> 
    `;
};

/**格式化样式 */
const formatStyle = (obj: ControlStyle, channelCode?: ChannelCodeEnum) => {
  const {
    fontFamily = 'SimSun',
    fontSize = 10,
    textAlign = 'left',
    fontWeight = 'normal',
    fontStyle = 'normal',
    textDecoration = 'none',
    opacity = 1,
  } = obj || {};
  /**透明度，抖音最大值为255需换算 */
  const alpha =
    channelCode === ChannelCodeEnum.DY
      ? Math.round(Number(opacity) * 255)
      : opacity;
  return `fontFamily:${fontFamily};fontSize:${fontSize}pt;align:${textAlign};alpha:${alpha};fontWeight:${fontWeight};fontItalic:${fontStyle === 'italic'};fontUnderline:${textDecoration === 'underline'};`;
};
