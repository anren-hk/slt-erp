import React, { useCallback, useState, type RefObject } from 'react';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { DownOutlined, Dropdown, msgWarn, type IOption } from '@slt/base-ui';
import { type CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { UpdateLineOfCreditModal } from '@/components/biz';

type Props = {
  tableRef?: RefObject<BizTableRef<CommonRecord>>;
  reload?: () => void;
};

export const LineOfCreditDropdown = (props: Props) => {
  const { tableRef, reload } = props;
  const { openTab } = useOpenTab();

  const [open, setOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<IOption>();

  const handleValidSelectedRows = useCallback(() => {
    const selectedRows = tableRef?.current?.getSelectedRows().selectedRows;
    const validSelectedRows = selectedRows?.filter((r) => {
      return (
        !!r?.merchantBaseInfo?.controlCredit && !!r?.merchantBaseInfo?.enable
      );
    });
    if (!validSelectedRows?.length || validSelectedRows.length > 1) {
      msgWarn('请选择一行数据，仅支持选择开启信用额度控制且启用的客户');
      return false;
    }

    const { id, merchantCustomName } =
      validSelectedRows[0]?.merchantBaseInfo || {};
    setSelectedCustomer({ label: merchantCustomName, value: id });
    return true;
  }, [tableRef]);

  const handleClickBtn = useCallback(() => {
    if (handleValidSelectedRows()) {
      setOpen(true);
    }
  }, [handleValidSelectedRows]);

  const handleClickDropdownItem = useCallback(
    (key: string) => {
      switch (key) {
        case 'record':
          openTab?.(routerMap.lineOfCreditChangeRecords.route);
          break;
        default:
          break;
      }
    },
    [openTab],
  );

  const handleCancel = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOk = useCallback(() => {
    handleCancel();
    reload?.();
  }, [handleCancel, reload]);

  return (
    <>
      <Dropdown.Button
        buttonAuthId="2046"
        icon={<DownOutlined />}
        onClick={handleClickBtn}
        menu={{
          items: [{ label: '充值/削减记录', key: 'record', authId: '2046' }],
          onClick: ({ key }) => handleClickDropdownItem(key),
        }}
      >
        充值/削减信用额度
      </Dropdown.Button>
      <UpdateLineOfCreditModal
        open={open}
        initialCustomer={selectedCustomer}
        onCancel={handleCancel}
        onOk={handleOk}
      />
    </>
  );
};
