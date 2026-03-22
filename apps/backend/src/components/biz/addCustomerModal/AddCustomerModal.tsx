import { SelectionModal } from '@slt/biz-ui';
import { bossCustomerManagePageUrl } from '@slt/services';
import { searchColumns, tableColumns } from './columns';
import type { AddCustomerModalProps } from './types';

/**
 * @description 添加客户弹窗
 * @author anye
 * @date 2024-12-16
 */
export const AddCustomerModal = (props: AddCustomerModalProps) => {
  const { trigger, onOk, echoData } = props;

  return (
    <SelectionModal
      title="添加客户"
      tableId="1734350940"
      trigger={trigger}
      bizTable={{
        table: {
          id: '1734350940',
          columns: tableColumns,
          rowKey: 'id',
          rowSelection: { type: 'checkbox', showSelectedCount: false },
          resizableHeader: false,
        },
        requestConfig: {
          api: { url: bossCustomerManagePageUrl },
          extraParams: { enable: 1, test: false },
        },
        search: { searchColumns: searchColumns, proportion: 3 },
      }}
      panel={{ title: '客户名称', nameKey: 'tenantName' }}
      onOk={onOk}
      echoData={echoData}
    />
  );
};
