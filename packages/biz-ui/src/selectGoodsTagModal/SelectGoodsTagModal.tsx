import {
  Button,
  Checkbox,
  Condition,
  Empty,
  Flex,
  Input,
  Modal,
  PlusOutlined,
  Radio,
  RedoOutlined,
  Space,
  Spin,
  Tooltip,
  Typography,
  type ModalProps,
} from '@slt/base-ui';
import { forwardRef, useImperativeHandle, useMemo } from 'react';
import useStyles from './styles';
import {
  type BaseGoodsTagDTO,
  type BatchOperationType,
  type SelectGoodsTagModalProps,
  type SelectGoodsTagModalRef,
} from './types';
import { OperableOptionGroup } from '../operableOptionGroup/OperableOptionGroup';
import { useSelectGoodsTagModal } from './useSelectGoodsTagModal';

/** 设置商品标签弹窗 */
export const SelectGoodsTagModal = forwardRef<
  SelectGoodsTagModalRef,
  SelectGoodsTagModalProps
>((props, ref) => {
  const { styles } = useStyles();

  const {
    tags,
    systemTags,
    customTags,
    systemCheckAll,
    customCheckAll,
    systemIndeterminate,
    customIndeterminate,
    selectedTags,
    showAddInput,
    searchValue,
    batchOperationType,
    initLoading,
    indeterminate,
    checkAll,
    isBatch,
    title,
    trigger,
    saveText,
    rowTagNum,
    customCanOperable,
    modalRef,
    open,
    close,
    handleOk,
    setSearchValue,
    onCancel,
    onBeforeTrigger,
    handleSearch,
    handleShowAddInput,
    handleReset,
    handleDeleteTag,
    handleCancelAdd,
    handleSaveCustomTag,
    handleClearSelected,
    setBatchOperationTypeTrigger,
    handleOptionGroupChange,
    handleSystemCheckAllChange,
    handleCustomCheckAllChange,
    handleCheckAllChange,
  } = useSelectGoodsTagModal(props);

  useImperativeHandle(ref, () => ({ open, close }));

  const renderFooter: ModalProps['footer'] = (onCancel, onOk) => {
    const checkedNum = selectedTags.length;

    return (
      <div className="flex w-full justify-between">
        <Space>
          {customCanOperable ? (
            <Typography.Link onClick={handleShowAddInput}>
              <PlusOutlined className={styles.plus_icon} />
              添加自定义标签
            </Typography.Link>
          ) : null}
          <Typography.Text>
            已选<span className={styles.checked_num}>{checkedNum}</span>个
          </Typography.Text>
          <Typography.Link onClick={handleClearSelected}>清空</Typography.Link>
        </Space>
        <Space>
          <Button onClick={onCancel}>取消</Button>
          <Button onClick={onOk} type="primary">
            {saveText}
          </Button>
        </Space>
      </div>
    );
  };

  /**
   * 是否显示空状态
   * 批量操作 或者 有添加自定义标签输入框时 不显示空状态
   */
  const { showCustomTags, showSystemTags, showEmpty } = useMemo(() => {
    /** 有自定义标签数据 */
    const hasCustomTags = !!customTags?.length;

    /** 有系统标签数据 */
    const hasSystemTags = !!systemTags?.length;

    return {
      showEmpty: !tags.length && !showAddInput,
      showSystemTags: hasSystemTags,
      showCustomTags: hasCustomTags || showAddInput,
    };
  }, [customTags?.length, showAddInput, systemTags?.length, tags.length]);

  return (
    <Modal
      ref={modalRef}
      trigger={trigger}
      size="l"
      type="edit"
      title={title}
      bodyProps={{ style: { overflow: 'hidden' } }}
      footer={renderFooter}
      destroyOnClose
      onOk={handleOk}
      onBeforeTrigger={onBeforeTrigger}
      onCancel={onCancel}
    >
      <Condition visible={isBatch}>
        <Radio.Group
          className="mb-base"
          options={[
            {
              label: '批量添加勾选商品标签',
              value: 'add',
            },
            {
              label: '批量移除勾选商品标签',
              value: 'remove',
            },
          ]}
          value={batchOperationType}
          onChange={(e) =>
            setBatchOperationTypeTrigger(e.target.value as BatchOperationType)
          }
        />
      </Condition>
      <Spin spinning={initLoading}>
        <Flex gap={8} className="mb-base">
          <Checkbox
            className="items-center"
            disabled={!tags.length}
            indeterminate={indeterminate}
            checked={checkAll}
            onChange={handleCheckAllChange}
          >
            全选
          </Checkbox>

          <Input.Search
            placeholder="输入搜索，回车查看结果"
            style={{ width: 300 }}
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
            }}
            onSearch={handleSearch}
          />
          <Tooltip title="重置">
            <Button
              type="link"
              icon={<RedoOutlined className="rotate-[270deg]" />}
              onClick={handleReset}
            />
          </Tooltip>
        </Flex>
        <div style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}>
          <Flex vertical gap={16}>
            <Flex vertical gap={12}>
              <Condition visible={showSystemTags}>
                <Flex gap={4}>
                  <Checkbox
                    disabled={!systemTags.length}
                    indeterminate={systemIndeterminate}
                    checked={systemCheckAll}
                    onChange={handleSystemCheckAllChange}
                  >
                    <Typography.Text className="text-base font-strong">
                      系统标签
                    </Typography.Text>
                  </Checkbox>
                </Flex>
              </Condition>
              <OperableOptionGroup
                type="checkbox"
                value={selectedTags.map((tag) => tag.value)}
                list={systemTags}
                optionConfig={{
                  colNumber: rowTagNum,
                }}
                onChange={(value) => handleOptionGroupChange(value, true)}
              />
            </Flex>
            <Flex vertical gap={12}>
              <Condition visible={showCustomTags}>
                <Flex gap={4}>
                  <Checkbox
                    disabled={!customTags.length}
                    indeterminate={customIndeterminate}
                    checked={customCheckAll}
                    onChange={handleCustomCheckAllChange}
                  >
                    <Typography.Text className="text-base font-strong">
                      自定义标签
                    </Typography.Text>
                  </Checkbox>
                </Flex>
              </Condition>
              <OperableOptionGroup
                type="checkbox"
                value={selectedTags.map((tag) => tag.value)}
                list={customTags}
                operateConfig={
                  customCanOperable
                    ? {
                        onEdit: (value, id) => {
                          void handleSaveCustomTag(value, id);
                        },
                        onDelete: (item) => {
                          void handleDeleteTag(item as BaseGoodsTagDTO);
                        },
                      }
                    : undefined
                }
                addConfig={
                  customCanOperable
                    ? {
                        showAddInput: showAddInput,
                        inputConfig: {
                          autoFocus: true,
                        },
                        onAdd: (value) => {
                          void handleSaveCustomTag(value);
                        },
                        onCancelAdd: handleCancelAdd,
                      }
                    : undefined
                }
                optionConfig={{
                  colNumber: rowTagNum,
                }}
                onChange={(value) => handleOptionGroupChange(value, false)}
              />
            </Flex>
            <Condition visible={showEmpty}>
              <Empty />
            </Condition>
          </Flex>
        </div>
      </Spin>
    </Modal>
  );
});
