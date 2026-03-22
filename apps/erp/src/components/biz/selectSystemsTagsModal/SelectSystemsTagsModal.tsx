import { Modal } from '@slt/base-ui';
import type { SelectSystemTagsModalProps } from './types';
import { useSelectSystemTagsData } from './useSelectSystemTagsData';
import { SelectSystemTagsFooter } from './SelectSystemTagsFooter';
import { SelectSystemsTagsContent } from './SelectSystemsTagsContent';

export const SelectSystemsTagsModal = (props: SelectSystemTagsModalProps) => {
  const {
    showSystemTags = true,
    title = '选择标签',
    okBtnText,
    scene,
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
    modalProps,
    trigger,
    setSearchValue,
    setShowAddInput,
    setSelectedSystemIds,
    setSelectedCustomIds,
    handleShowModal,
    handleCancelAdd,
    handleSearch,
    handleReset,
    handleCancel,
    handleRemoveSelectedTags,
    handleOkSelectedTags,
    handleDeleteTag,
    handleClearSelected,
    handleSaveCustomOrderTag,
  } = useSelectSystemTagsData(props);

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
          <SelectSystemTagsFooter
            scene={scene}
            selectedSystemIds={selectedSystemIds}
            selectedCustomIds={selectedCustomIds}
            setShowAddInput={setShowAddInput}
            handleClear={handleClearSelected}
            removeBtnText={removeBtnText}
            okBtnText={okBtnText}
            confirmLoading={confirmLoading}
            handleCancel={handleCancel}
            handleRemoveSelectedTags={handleRemoveSelectedTags}
            handleOkSelectedTags={handleOkSelectedTags}
          />
        )}
        {...modalProps}
      >
        <SelectSystemsTagsContent
          showSystemTags={showSystemTags}
          showAddInput={showAddInput}
          searchValue={searchValue}
          queryLoading={queryLoading}
          systemTags={systemTags}
          customTags={customTags}
          selectedSystemIds={selectedSystemIds}
          selectedCustomIds={selectedCustomIds}
          setSelectedCustomIds={setSelectedCustomIds}
          setSelectedSystemIds={setSelectedSystemIds}
          setSearchValue={setSearchValue}
          handleSearch={handleSearch}
          handleReset={handleReset}
          handleSaveCustomOrderTag={handleSaveCustomOrderTag}
          handleDeleteTag={handleDeleteTag}
          handleCancelAdd={handleCancelAdd}
        />
      </Modal>
    </>
  );
};
