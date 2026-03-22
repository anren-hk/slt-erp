import type { ReactElement } from 'react';

type ButtonIteBmKey =
  | 'upload'
  | 'addFolder'
  | 'automaticAssociation'
  | 'del'
  | 'download'
  | 'search';

type AllowedFileType =
  | 'jpg'
  | 'jpeg'
  | 'png'
  | 'bmp'
  | 'gif'
  | 'webp'
  | 'mp4'
  | 'flv'
  | 'avi'
  | 'mkv'
  | 'mov'
  | 'wmv'
  | 'ogv'
  | 'pdf'
  | 'doc'
  | 'docx'
  | 'xls'
  | 'xlsx'
  | 'ppt'
  | 'pptx'
  | 'zip'
  | '7z'
  | 'rar';

export type MaterialListComProps = {
  /** 文件夹或素材包Id */
  dirResCode: string;
  /** 面包屑根部文件夹或素材包标题 */
  rootBreadcrumbTitle: string;

  /** 是否存在树形结构
   * @default false
   */
  isHasTree?: boolean;
  /**checkbox的回显 文件id*/
  displayBackData?: Record<string, any>[];

  /**默认排序方式 name &  asc*/

  sortDefaultConfig?: { type: 'time' | 'name'; order: 'asc' | 'desc' };
} & TreeMaterialPackProps;

export type TreeMaterialPackProps = {
  /** 顶部需要展示的按钮 上传 | 新建文件夹 | 自动关联 | 删除 | 下载 | 搜索 */
  showButtons?: Array<ButtonIteBmKey>;

  /** 是否跨层级选中checkbox
   * @default true
   */
  isCrossLayerSelectCheckBox?: boolean;
  /** 显示checkbox的文件类型白名单 默认所有 */
  allowedFileTypes?: Array<AllowedFileType>;
  /** 显示checkbox的文件模式：文件和文件夹 | 文件 | 文件夹  默认文件和文件夹 */
  selectionMode?: 'both' | 'files' | 'folders';
  /** checkbox的模式 */
  checkboxMode?: 'single' | 'multiple';
  /** 显示操作按钮，重命名 | 解压 | 下载 | 删除 ，默认显示全部*/
  visibleTooltipButtons?: Array<'rename' | 'extract' | 'download' | 'delete'>;
  /** 自定义空状态 */
  customEmptyContent?: ReactElement;

  /** 是否第一次展示文件夹列表(系统推荐素材包列表),为特殊接口请求
   * @default false
   */
  isFirstShowFolderList?: boolean;
  /** checkbox选中的回调 */
  onSelectCheckboxChange: (selectedKeys: any[]) => void;
};
