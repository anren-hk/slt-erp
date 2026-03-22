import { useMemo } from 'react';
import { Space } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { tmsLogisticsUserDefinedTemplatePage } from '@slt/services';
import { useLogisticsPrintTemplate } from './useLogisticsPrintTemplate';
import { getColumns, getSearchColumns } from './columns';
import { AddLogisticsTemplate } from './components/addLogisticsTemplate/AddLogisticsTemplate';

export const LogisticsPrintTemplate = () => {
  const {
    tableRef,
    onReload,
    handleDelete,
    handleSetDefaultTemplate,
    handleEdit,
    handleCopy,
  } = useLogisticsPrintTemplate();

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
    };
  }, []);

  const columns = useMemo(() => {
    return getColumns({
      handleDelete,
      handleEdit,
      handleCopy,
      handleSetDefaultTemplate,
    });
  }, [handleCopy, handleDelete, handleEdit, handleSetDefaultTemplate]);

  const toolbarLeft = useMemo(() => {
    return (
      <Space className="mx-xs">
        <AddLogisticsTemplate onReload={onReload} />
      </Space>
    );
  }, [onReload]);

  return (
    <BizTable
      requestConfig={{
        api: tmsLogisticsUserDefinedTemplatePage(),
        extraParams: { templateType: 1 },
      }}
      table={{
        id: 'logisticsPrintTemplateList',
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
