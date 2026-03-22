import { PlusOutlined } from '@ant-design/icons';
import { Modal, Radio } from 'antd';
import { createStyles } from 'antd-style';
import { useCallback, useMemo, useState, type Key } from 'react';
import type { TreeDataNodeWithParents } from '../types';
import { getParentPath } from '../util/getParentPath';
import { Form } from '../../form/baseForm/BaseForm';
import { Condition } from '../../condition/Condition';
import { msgError, msgWarn } from '../../message/Message';
import { Button } from '../../button/Button';
import type { AuthId } from '../../hooks/useAuthProps';
import { Input } from '../../input/trimInput';

type Props = {
  authId?: AuthId;
  label: string;
  depth: number;
  rootKey?: string;
  treeData?: TreeDataNodeWithParents[];
  currentSelectNodes?: TreeDataNodeWithParents[];
  showAddLevelRadio: boolean;
  maxLabelLength?: number;
  onTreeNodeAdd:
    | ((params: { parentId?: React.Key; title: string }) => Promise<boolean>)
    | undefined;
  handleExpandOnAdd: (expandId: Key) => void;
};

export const AddTreeNodeButton = (props: Props) => {
  const {
    authId,
    currentSelectNodes,
    label,
    rootKey = '-1',
    depth,
    showAddLevelRadio,
    maxLabelLength,
    onTreeNodeAdd,
    handleExpandOnAdd,
  } = props;

  const { styles } = useStyles();

  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);

  const [form] = Form.useForm();

  const isRoot = useMemo(() => {
    return currentSelectNodes?.[0]?.key === rootKey;
  }, [currentSelectNodes, rootKey]);

  const isNotClassified = useMemo(() => {
    return currentSelectNodes?.[0]?.key === '-2';
  }, [currentSelectNodes]);

  const isDepthOver = useMemo(() => {
    if (currentSelectNodes?.[0]) {
      const paths = getParentPath(currentSelectNodes?.[0]);
      return paths.length >= depth;
    } else {
      return false;
    }
  }, [depth, currentSelectNodes]);

  const onClickAdd = useCallback(() => {
    if (!currentSelectNodes?.[0] && showAddLevelRadio) {
      msgError('请先选择分类');
      return;
    }

    if (isNotClassified) {
      msgWarn('未分类不能添加子分类');
      return;
    }

    form.resetFields();
    form.setFieldValue('type', isRoot ? `子级${label}` : `同级${label}`);
    setAddModalOpen(true);
  }, [
    currentSelectNodes,
    showAddLevelRadio,
    isNotClassified,
    form,
    isRoot,
    label,
  ]);

  const onCloseAddModal = useCallback(() => {
    setAddModalOpen(false);
  }, []);

  const onConfirmAddModal = useCallback(() => {
    form.submit();
  }, [form]);

  const onFormFinish = useCallback(
    async (value: { name: string; type: string }) => {
      const { name, type } = value;
      if (name?.length) {
        if (currentSelectNodes?.[0]) {
          const paths = getParentPath(currentSelectNodes?.[0]);
          let parentId: React.Key | undefined = undefined;
          if (type === `同级${label}`) {
            // 新增同级节点 取父级id
            parentId = paths[0];
          } else if (type === `子级${label}`) {
            // 新增子级节点 取当前节点id为父id
            parentId = currentSelectNodes?.[0].key;
          }

          const success = await onTreeNodeAdd?.({ parentId, title: name });
          if (
            (typeof success === 'object' && success?.success) ||
            (typeof success === 'boolean' && success)
          ) {
            onCloseAddModal();
            if (type === `子级${label}` && parentId) {
              handleExpandOnAdd(parentId);
            }
          }
        } else if (!showAddLevelRadio) {
          const success = await onTreeNodeAdd?.({ title: name });
          if (
            (typeof success === 'object' && success?.success) ||
            (typeof success === 'boolean' && success)
          ) {
            onCloseAddModal();
          }
        }
      } else {
        msgError('请输入名称');
      }
    },
    [
      currentSelectNodes,
      handleExpandOnAdd,
      label,
      onCloseAddModal,
      onTreeNodeAdd,
      showAddLevelRadio,
    ],
  );

  return (
    <>
      <Button
        authId={authId}
        icon={<PlusOutlined />}
        shape="circle"
        type="text"
        onClick={onClickAdd}
      />
      <Modal
        open={addModalOpen}
        title={`添加${label}`}
        onCancel={onCloseAddModal}
        onOk={onConfirmAddModal}
      >
        <Form
          enableUnsavedWarning={false}
          form={form}
          onFinish={onFormFinish}
          labelWidth={60}
        >
          <Form.Item
            className={styles.formItem}
            label={`${label}名称`}
            name="name"
            colon={false}
            rules={[{ required: true }]}
          >
            <Input
              placeholder="请输入"
              maxLength={maxLabelLength}
              showCount={Boolean(maxLabelLength)}
            />
          </Form.Item>
          <Condition visible={showAddLevelRadio}>
            <Form.Item label="层级" name="type" className={styles.formItem}>
              <Radio.Group>
                <Radio
                  value={`同级${label}`}
                  disabled={isRoot}
                >{`同级${label}`}</Radio>
                <Radio
                  value={`子级${label}`}
                  disabled={isDepthOver}
                >{`子级${label}`}</Radio>
              </Radio.Group>
            </Form.Item>
            <Form.Item label=" " className={styles.formItem}>
              <div className={styles.tertiaryTips}>
                {isRoot ? `当前处于一级${label}，只允许添加下级${label}` : null}
                {isDepthOver
                  ? `最多添加 ${depth} 级${label}，不能再添加下级${label}`
                  : null}
              </div>
            </Form.Item>
          </Condition>
        </Form>
      </Modal>
    </>
  );
};

export const useStyles = createStyles(({ token }) => {
  return {
    formItem: {
      marginBottom: token.marginXXS,
    },
    tertiaryTips: {
      color: token.colorTextTertiary,
    },
  };
});
