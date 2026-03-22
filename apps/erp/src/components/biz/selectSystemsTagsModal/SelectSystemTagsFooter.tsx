import { Button, Flex, PlusCircleOutlined, Typography } from '@slt/base-ui';
import type { SelectSystemTagsFooterProps } from './types';

export const SelectSystemTagsFooter = (props: SelectSystemTagsFooterProps) => {
  const {
    scene,
    selectedCustomIds,
    selectedSystemIds,
    confirmLoading,
    removeBtnText,
    okBtnText,
    setShowAddInput,
    handleClear,
    handleCancel,
    handleRemoveSelectedTags,
    handleOkSelectedTags,
  } = props;
  return (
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
        <Typography.Link onClick={handleClear}>清空</Typography.Link>
      </Flex>
      <Flex gap={12} justify="end">
        <Button onClick={handleCancel}>取消</Button>
        {scene === 'modify' ? (
          <Button
            color="primary"
            variant="outlined"
            loading={confirmLoading}
            onClick={handleRemoveSelectedTags}
          >
            {removeBtnText}
          </Button>
        ) : null}
        <Button
          color="primary"
          variant="solid"
          loading={confirmLoading}
          onClick={handleOkSelectedTags}
        >
          {okBtnText}
        </Button>
      </Flex>
    </Flex>
  );
};
