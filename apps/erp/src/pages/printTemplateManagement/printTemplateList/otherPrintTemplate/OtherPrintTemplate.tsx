import { useMemo } from 'react';
import { Space } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { tmsLogisticsUserDefinedTemplatePage } from '@slt/services';
import { useOtherPrintTemplate } from './useOtherPrintTemplate';
import { getColumns, getSearchColumns } from './columns';
import { AddOtherTemplate } from './components/addOtherTemplate/AddOtherTemplate';

export const OtherPrintTemplate = () => {
  const {
    tableRef,
    treeData,
    selectedKeysParams,
    onReload,
    onTreeSelect,
    handleEdit,
    handleSetDefaultTemplate,
    handleDelete,
    handleCopy,
  } = useOtherPrintTemplate();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({
      handleEdit,
      handleSetDefaultTemplate,
      handleDelete,
      handleCopy,
    });
  }, [handleEdit, handleSetDefaultTemplate, handleDelete, handleCopy]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <AddOtherTemplate onReload={onReload} />
      </Space>
    );
  }, [onReload]);

  return (
    <BizTable
      requestConfig={{
        api: tmsLogisticsUserDefinedTemplatePage(),
        extraParams: {
          templateType: 2,
          ...selectedKeysParams,
        },
      }}
      treeProps={{
        treeData,
        draggable: false,
        treeLoading: false,
        showSearch: true,
        searchPlaceholder: '请输入关键字搜索',
        onSelect: onTreeSelect,
      }}
      table={{
        id: 'otherPrintTemplateList',
        rowKey: 'id',
        columns,
        tableRef,
        rowSelection: false,
      }}
      toolbar={{
        left: toolbarLeft,
      }}
      search={search}
      tableWrapperClassName="mx-xs"
    />
  );
};
