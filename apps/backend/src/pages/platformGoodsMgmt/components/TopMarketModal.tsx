import {
  DownOutlined,
  Dropdown,
  Typography,
  type MenuProps,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { OperationConfirm, type BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsMarketGoodsSpuGoodsSticky,
  bmsMarketGoodsSpuGoodsUnpin,
} from '@slt/services';
import { useCallback } from 'react';
import { TopGoodsSortModal } from './TopGoodsSortModal';

type TopMarketModalProps = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  reloadTable: () => void;
  onBeforeTrigger: () => Promise<boolean> | boolean;
};

export const TopMarketModal = ({
  tableRef,
  reloadTable,
  onBeforeTrigger,
}: TopMarketModalProps) => {
  const { mutate: stickyGoods } = useMutation(bmsMarketGoodsSpuGoodsSticky);
  const { mutate: removeStickyGoods } = useMutation(
    bmsMarketGoodsSpuGoodsUnpin,
  );

  const onTopMarket = useCallback(async () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    return await stickyGoods({
      idList: selectedRowKeys as string[],
    });
  }, [stickyGoods, tableRef]);

  const onCancelTopMarket = useCallback(async () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    return await removeStickyGoods({
      idList: selectedRowKeys as string[],
    });
  }, [removeStickyGoods, tableRef]);

  const onOpenModalWithSelected = useCallback(
    (onClick: () => void) => {
      if (onBeforeTrigger()) {
        onClick();
      }
      return;
    },
    [onBeforeTrigger],
  );

  const items = [
    {
      label: (
        <OperationConfirm
          batchResult={false}
          successMsg="取消置顶成功"
          reload={reloadTable}
          tableRef={tableRef}
          modalProps={{
            title: '提示',
            content: '确定取消置顶所选商品吗',
            type: 'info',
          }}
          onConfirm={onCancelTopMarket}
        >
          {(onClick) => {
            return (
              <Typography.Link
                className="text-text"
                onClick={() => onOpenModalWithSelected(onClick)}
              >
                取消置顶
              </Typography.Link>
            );
          }}
        </OperationConfirm>
      ),
      key: '1',
      authId: '863',
    },
    {
      label: <TopGoodsSortModal reloadTable={reloadTable} />,
      key: '3',
      authId: '862',
    },
  ];

  return (
    <Dropdown.Button
      buttonAuthId="862"
      icon={<DownOutlined />}
      menu={{ items }}
    >
      <OperationConfirm
        batchResult={false}
        successMsg="置顶成功"
        reload={reloadTable}
        tableRef={tableRef}
        modalProps={{
          title: '提示',
          content: '确定置顶所选商品吗',
          type: 'info',
        }}
        onConfirm={onTopMarket}
      >
        {(onClick) => {
          return (
            <Typography.Link onClick={() => onOpenModalWithSelected(onClick)}>
              置顶选品市场
            </Typography.Link>
          );
        }}
      </OperationConfirm>
    </Dropdown.Button>
  );
};
