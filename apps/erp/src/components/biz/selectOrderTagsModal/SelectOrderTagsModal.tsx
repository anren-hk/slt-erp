import {
  Button,
  Condition,
  Empty,
  Flex,
  Form,
  Input,
  Modal,
  PlusCircleOutlined,
  Spin,
  Typography,
} from '@slt/base-ui';
import type { SelectOrderTagsModalProps } from './SelectOrderTagsModal.types';
import { useSelectOrderTagsModal } from './useSelectOrderTagsModal';
import type { OmsOrderTagDTO } from '@slt/services';
import { OperableOptionGroup } from '@slt/biz-ui';

export const SelectOrderTagsModal = (props: SelectOrderTagsModalProps) => {
  const {
    title = '选择标签',
    addBtnText = '添加选中标签',
    removeBtnText = '移除选中标签',
    confirmLoading,
    open,
    searchValue,
    showAddInput,
    selectedSystemIds,
    selectedCustomIds,
    queryLoading,
    systemTags,
    customTags,
    isOrderStrategy,
    setSearchValue,
    setShowAddInput,
    setSelectedSystemIds,
    setSelectedCustomIds,
    trigger,
    handleShowModal,
    handleCancelAdd,
    handleSearch,
    handleReset,
    handleCancel,
    handleRemoveSelectedTags,
    handleAddSelectedTags,
    handleDeleteTag,
    handleClearSelected,
    handleSaveCustomOrderTag,
  } = useSelectOrderTagsModal(props);

  return (
    <>
      {trigger(handleShowModal)}
      <Modal
        type="edit"
        title={title}
        size="l"
        open={open}
        destroyOnClose
        bodyProps={{ style: { overflow: 'hidden' } }}
        onCancel={handleCancel}
        footer={() => (
          <Flex justify="space-between">
            <Flex gap={24} align="center">
              <Typography.Link onClick={() => setShowAddInput(true)}>
                <PlusCircleOutlined className="mr-xs" />
                新增标签
              </Typography.Link>
              <Typography.Text>
                已选：
                <Typography.Text className="text-info">
                  {selectedCustomIds.length + selectedSystemIds.length}
                </Typography.Text>
              </Typography.Text>
              <Typography.Link onClick={handleClearSelected}>
                清空
              </Typography.Link>
            </Flex>
            <Flex gap={12} justify="end">
              <Button onClick={handleCancel}>取消</Button>
              {isOrderStrategy ? null : (
                <Button
                  color="primary"
                  variant="outlined"
                  loading={confirmLoading}
                  onClick={handleRemoveSelectedTags}
                >
                  {removeBtnText}
                </Button>
              )}
              <Button
                color="primary"
                variant="solid"
                loading={confirmLoading}
                onClick={handleAddSelectedTags}
              >
                {addBtnText}
              </Button>
            </Flex>
          </Flex>
        )}
      >
        <Flex gap={8} className="mb-base rounded-sm">
          <Input
            placeholder="请输入"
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
        <Spin spinning={queryLoading}>
          <Form
            enableUnsavedWarning={false}
            className="overflow-y-auto"
            style={{ maxHeight: 'calc(100vh - 430px)' }}
          >
            <div className="mb-xs text-lg text-text">系统标签</div>
            <Condition visible={!systemTags.length}>
              <Empty />
            </Condition>
            <OperableOptionGroup
              type="checkbox"
              value={selectedSystemIds}
              list={systemTags}
              fieldNames={{ label: 'tagName', value: 'id' }}
              onChange={(value) =>
                setSelectedSystemIds((preValue) => {
                  const visibleIds = new Set(
                    systemTags.map((t) => String(t.id)),
                  );
                  const nextValue = value.map((r) => String(r));
                  return [
                    ...preValue.filter((id) => !visibleIds.has(id)),
                    ...nextValue,
                  ];
                })
              }
            />
            <div className="mb-xs mt-lg text-lg text-text">自定义标签</div>
            <Condition visible={!(customTags.length || showAddInput)}>
              <Empty />
            </Condition>
            <OperableOptionGroup
              type="checkbox"
              value={selectedCustomIds}
              list={customTags}
              fieldNames={{ label: 'tagName', value: 'id' }}
              operateConfig={{
                onEdit: handleSaveCustomOrderTag,
                onDelete: (item) => handleDeleteTag(item as OmsOrderTagDTO),
              }}
              addConfig={{
                showAddInput,
                onAdd: handleSaveCustomOrderTag,
                onCancelAdd: handleCancelAdd,
              }}
              onChange={(value) => {
                setSelectedCustomIds((preValue) => {
                  const visibleIds = new Set(
                    customTags.map((t) => String(t.id)),
                  );
                  const nextValue = value.map((r) => String(r));
                  return [
                    ...preValue.filter((id) => !visibleIds.has(id)),
                    ...nextValue,
                  ];
                });
              }}
            />
          </Form>
        </Spin>
      </Modal>
    </>
  );
};
