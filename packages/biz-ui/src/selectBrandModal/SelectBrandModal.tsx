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
import { OperableOptionGroup } from '../operableOptionGroup/OperableOptionGroup';
import { useSelectBrandModal } from './useSelectBrandModal';
import type {
  ActionTypeEnum,
  BrandInfoType,
  SelectBrandModalProps,
  SelectBrandModalRef,
} from './types';
import type { OptionKey } from '../operableOptionGroup/components/optionGroupLayout/OptionGroupLayout.types';

/** 设置品牌弹窗 */
export const SelectBrandModal = forwardRef<
  SelectBrandModalRef,
  SelectBrandModalProps
>((props, ref) => {
  const {
    title,
    btnText = '请选择',
    saveText = '确定',
    scene = 'normal',
    rowNum = 2,
    addConfig,
  } = props;

  const {
    type,
    open,
    infos,
    selectedIds,
    showAddInput,
    searchValue,
    updateLoading,
    getLoading,
    batchOperationType,
    handleBatchOperation,
    setSearchValue,
    closeModal,
    openModal,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleDelete,
    handleCancelAdd,
    handleSave,
    handleClearSelected,
    setBatchOperationTypeTrigger,
    handleOptionGroupChange,
  } = useSelectBrandModal(props);
  const { styles } = useStyles();

  useImperativeHandle(ref, () => ({ closeModal, openModal }));

  const renderFooter = () => {
    const checkedNum = selectedIds.length;

    return (
      <div className="flex w-full justify-between">
        <Space>
          <Typography.Link onClick={handleShowAddInput}>
            <PlusOutlined className={styles.plus_icon} />
            添加自定义品牌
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
              handleBatchOperation(batchOperationType);
            }}
            loading={updateLoading}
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
    const hasCustomInfos = !!infos?.length;
    /** 批量操作标签 */
    const isBatch = scene === 'batch';

    return {
      showBatch: isBatch,
      showEmpty: !isBatch && !hasCustomInfos && !showAddInput,
    };
  }, [infos, scene, showAddInput]);

  return (
    <Modal
      trigger={
        <Flex align="center" className="w-full" onClick={openModal}>
          {btnText}
        </Flex>
      }
      size="l"
      type="edit"
      title={title || '请选择品牌'}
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
              label: type === 'checkbox' ? '批量添加勾选品牌' : '添加勾选品牌',
              value: 'set',
            },
            {
              label: type === 'checkbox' ? '批量移除勾选品牌' : '移除勾选品牌',
              value: 'clear',
            },
          ]}
          value={batchOperationType}
          onChange={(e) =>
            setBatchOperationTypeTrigger(e.target.value as ActionTypeEnum)
          }
        />
      </Condition>
      <Spin spinning={getLoading}>
        <Flex gap={8} className="mb-base rounded-sm">
          <Input
            placeholder="请输入品牌名称"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onPressEnter={(e) => {
              e.stopPropagation();
              handleSearch();
            }}
          />
          <Button type="primary" onClick={() => handleSearch()}>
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
            list={infos}
            businessText="品牌"
            operateConfig={{
              onEdit: (value: string, id: OptionKey) => {
                handleSave(value, id as string);
              },
              onDelete: (item) => {
                handleDelete(item as BrandInfoType);
              },
            }}
            addConfig={{
              showAddInput: showAddInput,
              onAdd: (value) => {
                handleSave(value);
              },
              onCancelAdd: handleCancelAdd,
              inputConfig: addConfig,
            }}
            optionConfig={{
              colNumber: rowNum,
            }}
            onChange={handleOptionGroupChange}
          />
        </div>
      </Spin>
    </Modal>
  );
});
