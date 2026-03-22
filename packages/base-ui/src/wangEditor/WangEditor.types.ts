import type { CommonRecord } from '@slt/base-utils';

export type WangEditorProps = {
  value?: string;
  onChange?: (value: string) => void;
  // /** 配置上传 接口地址 /basic/comm/file/commonUpload */
  // action?: string;
  /** 表单控件元素上绑定的 id 字段 */
  id?: string;
  /** 编辑器唯一ID */
  editorId: string;
  /**
   * 限制每次最多上传图片的个数
   * @default 1
   */
  uploadImgMaxLen?: number;
  /**
   * 默认限制图片大小 单位 M
   * @default 1M
   */
  uploadImgMaxSize?: number;
  /** 限制上传类型 默认['.jpg', '.jpeg', '.png']
   * @example ['.png']
   */
  uploadImgAccept?: string[];
  /** 自定义上传参数 */
  uploadImgParams?: CommonRecord;
  /**
   * 编辑器内容高度
   * @default 500
   * @example 300 | '300' | '300px' | 'calc(100vh - 300px)'
   */
  height?: number | string;
  /** 编辑器展示的自定义菜单项keys */
  editorInsertKeys?: string[];
  /**
   * 编辑器默认是否focus
   * @default true
   */
  autoFocus?: boolean;
  /**
   * 编辑器是否只读
   * @default false
   */
  readOnly?: boolean;
  /**
   * 是否隐藏编辑器工具栏
   * @default false
   */
  hideToolbar?: boolean;
  /**
   * 是否展示编辑器边框
   * @default true
   */
  showBorder?: boolean;
  /**
   * 编辑器是否内滚
   * @default true
   */
  needScroll?: boolean;
  /** 纯文本最大长度 */
  plainTextMaxLength?: number;
};
