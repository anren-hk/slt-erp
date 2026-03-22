import { Form, msgSuccess, type ModalRef, type StrOption } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { stockPlatformBillCategorySave } from '@slt/services';
import { useCallback, useMemo, useRef } from 'react';
import { type PlatformBillTypeParamsType } from '../types';

export type AddOrEditProjectModalProps = {
  type: 'add' | 'edit';
  /** 是否有编辑权限 */
  hasEditAuth: boolean;
  /** 编辑的项目 */
  originItem?: StrOption;
  /** 当前选中的平台相关的账单参数 */
  selectedPlatformParams?: PlatformBillTypeParamsType;
  /** 新增自定义项目后的回调 */
  onAdd?: (item: StrOption) => void;
  /** 编辑自定义项目后的回调 */
  onEdit?: () => void;
};

export const useAddOrEditProjectModal = (props: AddOrEditProjectModalProps) => {
  const {
    type,
    originItem,
    selectedPlatformParams,
    hasEditAuth,
    onAdd,
    onEdit,
  } = props;
  const [form] = Form.useForm<{ projectName: string }>();

  const isAdd = useMemo(() => type === 'add', [type]);
  const modalRef = useRef<ModalRef>(null);

  const { mutate: saveOrEditAsync, isMutating: confirmLoading } = useMutation(
    stockPlatformBillCategorySave,
  );

  const handleInit = useCallback(() => {
    if (isAdd) {
      form.resetFields();
    } else {
      form.setFieldsValue({ projectName: originItem?.label });
    }
  }, [form, isAdd, originItem?.label]);

  const handleFinish = useCallback(
    async (values: { projectName: string }) => {
      if (!selectedPlatformParams) {
        return;
      }

      const params = {
        categoryName: values.projectName,
        platformBillType: selectedPlatformParams.type,
        platformBillSubType: selectedPlatformParams.subType,
        platformType: selectedPlatformParams.platformType,
        ...(originItem ? { id: originItem.value } : {}),
      };
      const res = await saveOrEditAsync(params);
      if (res.success) {
        msgSuccess(`${isAdd ? '新增' : '编辑'}成功`);
        modalRef.current?.onClose();
        if (isAdd) {
          onAdd?.({ label: values.projectName, value: res?.data || '' });
        } else {
          onEdit?.();
        }
      }
    },
    [isAdd, onAdd, onEdit, originItem, saveOrEditAsync, selectedPlatformParams],
  );

  return {
    form,
    isAdd,
    modalRef,
    confirmLoading,
    hasEditAuth,
    handleInit,
    handleFinish,
  };
};
