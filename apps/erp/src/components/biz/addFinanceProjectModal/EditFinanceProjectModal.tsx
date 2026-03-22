import {
  findTreePathByValue,
  Form,
  message,
  Modal,
  Typography,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicFinanceProjectCategoryQueryTree,
  basicFinanceProjectCreate,
  basicFinanceProjectCreateOrUpdateCheck,
  basicFinanceProjectQuery,
  basicFinanceProjectUpdate,
  type BasicFinanceProjectCreateParams,
} from '@slt/services';
import { Fragment, useCallback, useState } from 'react';
import { AddOrEditModalContent } from './AddOrEditModalContent';
import { FinanceProjectType, type AddOrEditModalFormData } from './types';

type Props = {
  record: { id: string };
  isCopy: boolean;
  reload?: () => Promise<void>;
  projectType: FinanceProjectType;
};

/**
 * @description 费用项目 - 编辑资料
 * @author anye
 * @date 2024-11-04
 */
export const EditFinanceProjectModal = (props: Props) => {
  const { projectType, record, isCopy, reload } = props;

  const [modalOpen, setModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const { mutate: mutateFinanceProjectCreate } = useMutation(
    basicFinanceProjectCreate,
  );

  const { mutate: mutateFinanceProjectUpdate } = useMutation(
    basicFinanceProjectUpdate,
  );

  const { mutate: mutateFinanceProjectQuery } = useMutation(
    basicFinanceProjectQuery,
  );
  const { mutate: mutateFinanceProjectCreateOrUpdateCheck } = useMutation(
    basicFinanceProjectCreateOrUpdateCheck,
  );

  const [form] = Form.useForm<AddOrEditModalFormData>();

  const { data: selectData, reload: reloadSelectData } = useQuery(
    basicFinanceProjectCategoryQueryTree({
      projectCategoryType: projectType,
      searchInputTree: true,
    }),
  );

  const echoData = useCallback(async () => {
    const { success, data } = await mutateFinanceProjectQuery({
      id: record.id,
    });
    if (success && data) {
      const { projectName, projectNo, projectCategoryId } = data;
      const path =
        !!selectData?.length && !!projectCategoryId
          ? findTreePathByValue({
              targetValue: projectCategoryId,
              options: selectData,
              fieldNames: { label: 'title', value: 'key' },
            })?.map((r) => r.key)
          : undefined;
      form.setFieldsValue({
        projectName,
        projectNo,
        projectCategoryId: path,
      });
    }
  }, [form, mutateFinanceProjectQuery, record.id, selectData]);

  const showModal = useCallback(async () => {
    setModalOpen(true);

    setConfirmLoading(true);
    await echoData();
    setConfirmLoading(false);
  }, [echoData]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    form.resetFields();
  }, [form]);

  const onModalCancel = useCallback(() => {
    closeModal();
  }, [closeModal]);

  const handleSave = useCallback(
    async (params: BasicFinanceProjectCreateParams) => {
      const api = isCopy
        ? mutateFinanceProjectCreate(params)
        : mutateFinanceProjectUpdate({
            id: record.id,
            ...params,
          });
      const { data } = await api;

      if (data) {
        message.success(`${isCopy ? '新增' : '编辑'}成功`);
        void reload?.();
        closeModal();
      }
    },
    [
      closeModal,
      isCopy,
      mutateFinanceProjectCreate,
      mutateFinanceProjectUpdate,
      record.id,
      reload,
    ],
  );

  const onFormFinish = useCallback(
    async (values: AddOrEditModalFormData) => {
      const { projectName, projectNo, projectCategoryId } = values;
      const categoryId = Number(projectCategoryId?.at(-1) || 0);
      const { success, data: checkMessage } =
        await mutateFinanceProjectCreateOrUpdateCheck({
          id: isCopy ? undefined : record.id,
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
            await handleSave(params);
          },
        });
      } else {
        await handleSave(params);
      }
    },
    [
      handleSave,
      isCopy,
      mutateFinanceProjectCreateOrUpdateCheck,
      projectType,
      record.id,
    ],
  );

  return (
    <Fragment>
      {isCopy ? (
        <Typography.Link
          authId={projectType === FinanceProjectType['收入项目'] ? '95' : '102'}
          onClick={showModal}
        >
          复制
        </Typography.Link>
      ) : (
        <Typography.Link
          authId={projectType === FinanceProjectType['收入项目'] ? '96' : '103'}
          onClick={showModal}
        >
          编辑
        </Typography.Link>
      )}

      <Modal
        title={isCopy ? '新增资料' : '编辑资料'}
        type="edit"
        open={modalOpen}
        onOk={() => {
          form.submit();
        }}
        onCancel={onModalCancel}
        confirmLoading={confirmLoading}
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
