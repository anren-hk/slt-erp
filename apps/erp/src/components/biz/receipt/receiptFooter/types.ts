import type { CommonRecord } from '@slt/base-utils';
import type { BillTypeEnum } from '@slt/utils';

export type ReceiptFooterProps = {
  billType?: BillTypeEnum;
  /** 单据页面的类型: add edit view */
  pageType?: string;
  /**
   * 单据的详情
   * - 取创建用户名称显示制单人
   * - 有详情才显示编辑按钮
   */
  detailInfo: CommonRecord | undefined | null;
  /**保存loading */
  saveLoading?: boolean;
  /**保存草稿loading */
  saveDraftLoading?: boolean;
  /** 是否展示新增按钮 */
  showAddBtn?: boolean;
  /** 是否展示编辑按钮 */
  showEditBtn?: boolean;
  /** 是否展示保存按钮 */
  showSaveBtn?: boolean;
  /**单据已确认状态不展示-保存成草稿按钮 */
  showSaveDraftBtn?: boolean;
  /**自定义编辑按钮 */
  customEditBtn?: React.ReactNode;
  /**新增按钮权限id */
  addAuthId?: string;
  /**编辑按钮权限id */
  editAuthId?: string;
  /**取消 */
  handleCancel: () => void;
  /**保存、保存成草稿 */
  handleSave: (isDraft?: boolean) => void;
  /**新增 */
  handleAdd: () => void;
  /**编辑 */
  handleEdit?: () => void;
  /**是否是云仓 */
  isCloudWarehouse?: boolean;
};
