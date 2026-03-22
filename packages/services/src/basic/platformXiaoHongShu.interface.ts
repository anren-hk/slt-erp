/**
 * https://open.xiaohongshu.com/document/api?apiNavigationId=56&id=3&gatewayId=103&gatewayVersionId=1661&apiId=5749&apiParentNavigationId=14
 */

export interface XiaoHongShuPropertyDTO {
  /** 属性编号 */
  id: string;
  /** 是否必填，true为必填，false为选填 */
  isRequired: boolean;
  /** 属性中文名 */
  name: string;
  /** 属性英文名 */
  enName: string;
  /** 是否接受图片，true为是，false为否 */
  acceptsImage: boolean;
  /** 是否多选, true为多选, false为单选 */
  isMulti: boolean;
  /** 输入类型 0-文本 1-单选 2-多选 */
  inputType: 0 | 1 | 2;
  /** 是否可以自定义属性值（输入类型为单选、多选才有效），true为是，false为否（暂时不实现） */
  customizable: boolean;
}
