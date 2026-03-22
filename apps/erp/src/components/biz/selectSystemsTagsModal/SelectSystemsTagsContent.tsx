import {
  Button,
  Condition,
  Empty,
  Flex,
  Form,
  Input,
  Spin,
} from '@slt/base-ui';
import { OperableOptionGroup } from '@slt/biz-ui';
import type { SelectSystemTagsContentProps } from './types';
import type { OmsOrderTagDTO } from '@slt/services';

export const SelectSystemsTagsContent = (
  props: SelectSystemTagsContentProps,
) => {
  const {
    showSystemTags,
    showAddInput,
    searchValue,
    queryLoading,
    systemTags,
    customTags,
    selectedSystemIds,
    selectedCustomIds,
    handleCancelAdd,
    handleDeleteTag,
    setSelectedCustomIds,
    handleSaveCustomOrderTag,
    setSelectedSystemIds,
    setSearchValue,
    handleSearch,
    handleReset,
  } = props;
  return (
    <>
      <Flex gap={8} className="mb-base rounded-sm">
        <Input
          placeholder="请输入"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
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
          {showSystemTags ? (
            <>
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
                  setSelectedSystemIds(value.map((r) => String(r)))
                }
              />
            </>
          ) : null}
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
            onChange={(value) =>
              setSelectedCustomIds(value.map((r) => String(r)))
            }
          />
        </Form>
      </Spin>
    </>
  );
};
