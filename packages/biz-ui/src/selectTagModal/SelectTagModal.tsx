import {
  Button,
  Condition,
  Empty,
  Flex,
  Input,
  Modal,
  PlusOutlined,
  Radio,
  Space,
  Spin,
  Typography,
} from '@slt/base-ui';
import { forwardRef, useImperativeHandle, useMemo } from 'react';
import useStyles from './styles';
import {
  type BaseTagDTO,
  type SelectTagModalProps,
  type SelectTagModalRef,
} from './types';
import { OperableOptionGroup } from '../operableOptionGroup/OperableOptionGroup';
import { useSelectTagModal } from './useSelectTagModal';

/** 设置标签弹窗 */
export const SelectTagModal = forwardRef<
  SelectTagModalRef,
  SelectTagModalProps
>((props, ref) => {
  const {
    title,
    btnText = '请选择',
    saveText = '确定',
    scene = 'normal',
    rowTagNum = 3,
    addTagConfig,
  } = props;

  const {
    type,
    open,
    tags,
    selectedIds,
    showAddInput,
    searchValue,
    setTagLoading,
    clearTagLoading,
    initLoading,
    batchOperationType,
    batchTagOperation,
    setSearchValue,
    setSelectedIds,
    closeModal,
    openModal,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleDeleteTag,
    handleCancelAdd,
    handleSaveCustomTag,
    handleClearSelected,
    setBatchOperationTypeTrigger,
    handleOptionGroupChange,
  } = useSelectTagModal(props);
  const { styles } = useStyles();

  useImperativeHandle(ref, () => ({ closeModal, openModal }));

  const renderFooter = () => {
    const checkedNum = selectedIds.length;
    const operationLoading = clearTagLoading || setTagLoading;

    return (
      <div className="flex w-full justify-between">
        <Space>
          <Typography.Link onClick={handleShowAddInput}>
            <PlusOutlined className={styles.plus_icon} />
            添加自定义标签
          </Typography.Link>
          <Typography.Text>
            已选<span className={styles.checked_num}>{checkedNum}</span>个
          </Typography.Text>
          <Typography.Link onClick={handleClearSelected}>清空</Typography.Link>
        </Space>
        <Space>
          <Button onClick={closeModal}>取消</Button>
          <Button
            onClick={() => {
              batchTagOperation(batchOperationType);
            }}
            loading={operationLoading}
            type="primary"
          >
            {saveText}
          </Button>
        </Space>
      </div>
    );
  };

  const { showBatch, showEmpty } = useMemo(() => {
    /** 有自定义标签数据 */
    const hasCustomTags = !!tags?.length;
    /** 批量操作标签 */
    const isBatch = scene === 'batch';

    return {
      showBatch: isBatch,
      showEmpty: !isBatch && !hasCustomTags && !showAddInput,
    };
  }, [tags, scene, showAddInput]);

  return (
    <Modal
      trigger={
        <Flex align="center" className="w-full" onClick={openModal}>
          {btnText}
        </Flex>
      }
      size="l"
      type="edit"
      title={title || '请选择标签'}
      bodyProps={{ style: { overflow: 'hidden' } }}
      footer={renderFooter}
      open={open}
      onCancel={closeModal}
      destroyOnClose
    >
      <Condition visible={showBatch}>
        <Radio.Group
          className="mb-base"
          options={[
            {
              label: type === 'checkbox' ? '批量添加勾选标签' : '添加勾选标签',
              value: 'set',
            },
            {
              label: type === 'checkbox' ? '批量移除勾选标签' : '移除勾选标签',
              value: 'clear',
            },
          ]}
          value={batchOperationType}
          onChange={(e) => setBatchOperationTypeTrigger(e.target.value)}
        />
      </Condition>
      <Spin spinning={initLoading}>
        <Flex gap={8} className="mb-base rounded-sm">
          <Input
            placeholder="请输入标签名称"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onPressEnter={(e) => {
              e.stopPropagation();
              handleSearch();
            }}
          />
          <Button type="primary" onClick={handleSearch}>
            搜索
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </Flex>
        <div style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}>
          <Condition visible={showEmpty}>
            <Empty />
          </Condition>
          <OperableOptionGroup
            type={type}
            value={selectedIds}
            list={tags}
            fieldNames={{ label: 'tagName', value: 'id' }}
            operateConfig={{
              onEdit: handleSaveCustomTag,
              onDelete: (item) => handleDeleteTag(item as BaseTagDTO),
            }}
            addConfig={{
              showAddInput: showAddInput,
              onAdd: handleSaveCustomTag,
              onCancelAdd: handleCancelAdd,
              inputConfig: addTagConfig,
            }}
            optionConfig={{
              colNumber: rowTagNum,
            }}
            onChange={handleOptionGroupChange}
          />
        </div>
      </Spin>
    </Modal>
  );
});
