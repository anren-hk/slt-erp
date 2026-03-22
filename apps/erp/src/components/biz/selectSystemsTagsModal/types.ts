import type { ModalProps } from '@slt/base-ui';
import type { YTRequest } from '@slt/net';
import type {
  BasicTagType,
  OmsOrderTagDTO,
  SystemTagCommonQuery,
  SystemTagCommonVO,
} from '@slt/services';
import type { Dispatch, ReactElement } from 'react';

export type SelectSystemTagsContentProps = {
  /** 是否展示系统标签 */
  showSystemTags: boolean;
  /** 是否展示新增标签输入框 */
  showAddInput: boolean;
  /** 搜索值 */
  searchValue: string;
  /** 查询是否正在请求中 */
  queryLoading: boolean;
  /** 系统标签 */
  systemTags: OmsOrderTagDTO[];
  /** 自定义标签 */
  customTags: OmsOrderTagDTO[];
  /** 已选择的系统标签 */
  selectedSystemIds: string[];
  /** 已选择的自定义标签 */
  selectedCustomIds: string[];
  setSelectedCustomIds: React.Dispatch<React.SetStateAction<string[]>>;
  setSelectedSystemIds: React.Dispatch<React.SetStateAction<string[]>>;
  setSearchValue: Dispatch<React.SetStateAction<string>>;
  handleSearch: (value?: string) => void;
  handleReset: () => void;
  handleSaveCustomOrderTag: (value: string, id?: string | number) => void;
  handleDeleteTag: (selectedItem: OmsOrderTagDTO) => void;
  handleCancelAdd: () => void;
};

export type SelectSystemTagsFooterProps = {
  /** 使用场景 */
  scene: 'select' | 'modify';
  /** 已选择的系统标签 */
  selectedCustomIds: string[];
  /** 已选择的自定义标签 */
  selectedSystemIds: string[];
  /** 确定按钮loading */
  confirmLoading?: boolean;
  /** 移除标签按钮文字 */
  removeBtnText: string;
  /** 确认标签按钮文字 */
  okBtnText: string;
  /** 控制新增标签输入框的显示 */
  setShowAddInput: Dispatch<React.SetStateAction<boolean>>;
  handleClear: () => void;
  handleCancel: () => void;
  handleRemoveSelectedTags: () => void;
  handleOkSelectedTags: () => void;
};

export type SelectSystemTagsParams = {
  /** 标签名称 */
  tagNames: string[];
  /** 标签 */
  tagIds: string[];
};

export type SelectSystemTagsModalProps = {
  /**
   * 是否展示系统标签
   * @default true
   */
  showSystemTags?: boolean;
  /**
   * 使用场景：
   * select: 选择标签
   * modify: 修改标签
   * @default 'select'
   */
  scene?: 'select' | 'modify';
  /** 标签类型 */
  tagType: BasicTagType;
  /** 查询接口 */
  getRequest: (data?: SystemTagCommonQuery) => YTRequest<SystemTagCommonVO>;
  /**必须选择
   * @default true
   */
  isRequired?: boolean;
  /**弹窗title */
  title?: string;
  /** 默认选中订单ids */
  defaultIds?: string[];
  /** 确定按钮loading */
  confirmLoading?: boolean;
  /**查询标签列表额外参数 */
  queryTagParams?: SystemTagCommonQuery;
  /**添加标签按钮文字
   * @default 添加选中标签
   */
  okBtnText?: string;
  /**移除标签按钮文字
   * @default 移除选中标签
   */
  removeBtnText?: string;
  /** 弹窗按钮 */
  trigger: (onClick: () => void) => ReactElement;
  /** 删除标签前的操作，返回false不会执行后续删除操作 */
  onBeforeDelete?: (item: OmsOrderTagDTO) => boolean | Promise<boolean>;
  /** 点击移除标签 */
  onRemove?: (params: SelectSystemTagsParams, close: () => void) => void;
  onOk?: (params: SelectSystemTagsParams, close: () => void) => void;
  modalProps?: Partial<ModalProps>;
};
