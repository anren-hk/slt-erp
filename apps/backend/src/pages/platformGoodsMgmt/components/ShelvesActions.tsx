import { msgWarn, Space } from '@slt/base-ui';
import { SetOfficialTagModal } from './SetOfficialTagModal';
import { TopMarketModal } from './TopMarketModal';
import { UnShelveMarketModal } from './UnShelveMarketModal';
import { useCallback } from 'react';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { MarketGoodsOrderRuleModal } from './MarketGoodsOrderRuleModal';

type ShelvesActionsProps = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
};

export const ShelvesActions = ({ tableRef }: ShelvesActionsProps) => {
  const reloadTable = useCallback(() => {
    tableRef?.current?.reload();
  }, [tableRef]);

  const getSelectedRowKeys = useCallback(() => {
    return tableRef?.current?.getSelectedRows()?.selectedRowKeys;
  }, [tableRef]);

  const onBeforeTrigger = useCallback(() => {
    if (getSelectedRowKeys()?.length) {
      return true;
    } else {
      msgWarn('请先勾选数据');
      return false;
    }
  }, [getSelectedRowKeys]);

  return (
    <Space>
      <UnShelveMarketModal
        tableRef={tableRef}
        reloadTable={reloadTable}
        onBeforeTrigger={onBeforeTrigger}
      />
      <TopMarketModal
        onBeforeTrigger={onBeforeTrigger}
        reloadTable={reloadTable}
        tableRef={tableRef}
      />
      <MarketGoodsOrderRuleModal reloadTable={reloadTable} />
      <SetOfficialTagModal tableRef={tableRef} />
    </Space>
  );
};
