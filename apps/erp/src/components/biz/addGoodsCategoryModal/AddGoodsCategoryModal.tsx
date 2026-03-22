import { Modal, Tree } from '@slt/base-ui';
import { useGoodsCategoryTreeData } from '@/hooks/bizHooks/useGoodsCategoryTreeData';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { CategoryTreeTypeEnum } from '@/constants/common';

type AddGoodsCategoryModalType = {
  type: CategoryTreeTypeEnum;
  title?: string;
  value?: { label?: string; value?: string };
  /**最大名称长度 */
  maxLabelLength?: number;
  afterOk?: () => void;
  onBeforeTrigger?: () => boolean | Promise<boolean>;
  onChange?: (value?: { label?: string; value?: string }) => void;
};

export type AddGoodsCategoryModalRef = {
  showModal: () => void;
};

/** 添加商品分类弹窗 */
export const AddGoodsCategoryModal = forwardRef<
  AddGoodsCategoryModalRef,
  AddGoodsCategoryModalType
>((props: AddGoodsCategoryModalType, ref) => {
  const {
    type = CategoryTreeTypeEnum.Goods,
    title = '添加商品分类',
    value: propsValue,
    maxLabelLength,
    onBeforeTrigger,
    afterOk,
    onChange,
  } = props;
  const [visible, setVisible] = useState(false);

  const {
    selectedNode,
    treeData,
    treeLoading,
    onTreeNodeChange,
    onTreeSortChange,
    onTreeNodeAdd,
    onSelectTreeNode,
  } = useGoodsCategoryTreeData({ type });

  const handleOk = () => {
    afterOk?.();
    setVisible(false);
    // NOTE: 不支持选择全部分类
    if (selectedNode?.key !== '-1') {
      onChange?.({
        value: selectedNode?.key as string,
        label: selectedNode?.title as string,
      });
    }
  };

  const handleBeforeNodeChange = (type: 'edit' | 'delete', label?: string) => {
    if (type === 'delete') {
      onChange?.(undefined);
      return;
    }
    if (typeof propsValue !== 'string') {
      const { value } = propsValue || {};
      onChange?.({
        ...propsValue,
        label,
        value,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    showModal: () => setVisible(true),
  }));

  return (
    <Modal
      title={title}
      open={visible}
      type="edit"
      okText="确定"
      size="s"
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
      onCancel={() => setVisible(false)}
    >
      <Tree
        height={200}
        treeData={treeData}
        showSearch
        showAdd
        showDelete
        showEdit
        treeLoading={treeLoading}
        maxLabelLength={maxLabelLength}
        onTreeNodeChange={(params) =>
          onTreeNodeChange(params, handleBeforeNodeChange)
        }
        onTreeSortChange={onTreeSortChange}
        onTreeNodeAdd={onTreeNodeAdd}
        onSelect={onSelectTreeNode}
        deleteConfirm={{
          content: '确定要删除该分类吗？',
        }}
        searchPlaceholder="请输入分类名称定位"
      />
    </Modal>
  );
});
