import { Form, message, Modal } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicFinanceProjectCategoryQueryTree,
  basicFinanceProjectCreate,
  basicFinanceProjectCreateOrUpdateCheck,
  type BasicFinanceProjectCreateParams,
} from '@slt/services';
import {
  Fragment,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import type { AddOrEditModalFormData, FinanceProjectType } from './types';
import type { CommonRecord } from '@slt/base-utils';

type Props = {
  title: string;
  trigger: (showModal: () => void) => ReactNode;
  reload?: () => Promise<void> | void;
  projectType: FinanceProjectType;
  selectedNode?: CommonRecord;
};

const findNodePath = (data: CommonRecord[], targetKey: string): string[] => {
  for (const node of data) {
    if (node.key === targetKey) {
      return [node.key];
    }

    if (node.children) {
      const childPath = findNodePath(node.children, targetKey);
      if (childPath.length > 0) {
        return [node.key, ...childPath];
      }
    }
  }

  return [];
};

/**
 * @description 费用项目/收入项目 - 新增资料
 * @author anye
 * @date 2024-11-04
 */
export const AddFinanceProjectModal = (props: Props) => {
  const { title, projectType, trigger, reload, selectedNode } = props;

  const [modalOpen, setModalOpen] = useState(false);

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const { data: selectData, reload: reloadSelectData } = useQuery(
    basicFinanceProjectCategoryQueryTree({
      projectCategoryType: projectType,
      searchInputTree: true,
    }),
  );

  useEffect(() => {
    if (modalOpen && selectData?.length && selectedNode?.key) {
      form.setFieldsValue({
        projectCategoryId: findNodePath(selectData, selectedNode?.key),
      });
    }
  }, [selectedNode, selectData, modalOpen, form]);

  const { mutate: mutateFinanceProjectCreate } = useMutation(
    basicFinanceProjectCreate,
  );
  const { mutate: mutateFinanceProjectCreateOrUpdateCheck } = useMutation(
    basicFinanceProjectCreateOrUpdateCheck,
  );

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onModalCancel = useCallback(() => {
    closeModal();
  }, [closeModal]);

  const handleSave = useCallback(
    async (params: BasicFinanceProjectCreateParams) => {
      const { data } = await mutateFinanceProjectCreate(params);

      if (data) {
        message.success('新增成功');
        void reload?.();
        closeModal();
      }
    },
    [closeModal, mutateFinanceProjectCreate, reload],
  );

  const onFormFinish = useCallback(
    async (values: AddOrEditModalFormData) => {
      const { projectName, projectNo, projectCategoryId } = values;
      const categoryId = Number(projectCategoryId?.at(-1) || 0);
      const { success, data: checkMessage } =
        await mutateFinanceProjectCreateOrUpdateCheck({
          projectNo,
          projectName,
        });
      if (!success) {
        return;
      }

      const params: BasicFinanceProjectCreateParams = {
        projectName,
        projectNo,
        projectCategoryId: categoryId || undefined,
        projectType,
      };

      if (checkMessage) {
        Modal.confirm({
          title: '提示',
          okText: '保存',
          content: checkMessage,
          onOk: async () => {
            return await handleSave(params);
          },
        });
      } else {
        return await handleSave(params);
      }
    },
    [handleSave, mutateFinanceProjectCreateOrUpdateCheck, projectType],
  );

  return (
    <Fragment>
      <Modal
        title={title}
        type="edit"
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        destroyOnClose
        trigger={trigger(showModal)}
      >
        <AddOrEditModalContent
          form={form}
          treeData={selectData}
          reloadTreeData={reloadSelectData}
          onFormFinish={onFormFinish}
        />
      </Modal>
    </Fragment>
  );
};
