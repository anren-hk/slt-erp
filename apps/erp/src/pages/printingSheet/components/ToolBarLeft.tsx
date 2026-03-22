import { Button, Space } from '@slt/base-ui';
import type { ToolBarLeftProps } from '../types';
import { ConfirmOrderModal } from './modal/ConfirmOrderModal';
import { printingBillBatchDelete } from '@slt/services';
import { BatchDropdown } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import type { RawValue } from '@slt/utils';
import { useMutation } from '@slt/net-query';

function ToolBarLeft(props: ToolBarLeftProps) {
  const { sheetType, tableRef } = props;
  const { openTab } = useOpenTab();
  const { mutate: batchDeletePrintApplySheet } = useMutation(
    printingBillBatchDelete,
  );

  const handleToSheetOperation = () => {
    openTab(routerMap.printingApplyForSheetAdd.route);
  };

  if (sheetType === 1) {
    return (
      <Space>
        <Button type="primary" authId="2219" onClick={handleToSheetOperation}>
          新增印刷申请单
        </Button>
        <BatchDropdown
          tableRef={tableRef}
          reload={() => tableRef.current?.reload()}
          deleteProps={{
            tableId: '1746001056017',
            authId: '2222',
            content: (
              <>
                <div>是否确认删除所选数据</div>
                <div className="text-text-secondary">
                  注：删除时会自动过滤单据状态=已接单的单据
                </div>
              </>
            ),
            batchResult: true,
            optName: '删除草稿',
            onConfirm: (ids: RawValue[]) => {
              return batchDeletePrintApplySheet({ ids: ids.join(',') });
            },
          }}
        />
      </Space>
    );
  }

  return (
    <Space>
      <ConfirmOrderModal
        tableRef={tableRef}
        cb={() => tableRef.current?.reload()}
      />
    </Space>
  );
}

export default ToolBarLeft;
