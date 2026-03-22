import {
  Button,
  Flex,
  message,
  Modal,
  PlusOutlined,
  Space,
  Typography,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, type BizTableRef } from '@slt/biz-ui';
import {
  AddPlatformInfoModal,
  GoodsSkuDistributionType,
  SetCommodityPriceModal,
} from '@/components/biz';
import { net } from '@slt/net';
import {
  basicGoodsPriceControlPageUrl,
  basicGoodsPriceControlSetting,
} from '@slt/services';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useColumns } from './hooks/useColumns';
import { useSearchColumns } from './hooks/useSearchColumns';

const CommodityPriceControlManagement = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const [open, setOpen] = useState(false);

  const [isAdd, setIsAdd] = useState(false);

  const onClosePriceModal = useCallback(() => {
    setOpen(false);
    setDistributionSpuIds([]);
    setIsAdd(false);
  }, []);

  const [distributionSpuIds, setDistributionSpuIds] = useState<string[]>([]);

  const handleSelectAddPlatformInfo = useCallback(
    (selectInfo: CommonRecord[]) => {
      setDistributionSpuIds(selectInfo?.map((item) => item.id));
      setOpen(true);
      setIsAdd(true);
    },
    [],
  );

  const handleModifyPrice = useCallback((distributionSpuId: string[]) => {
    setDistributionSpuIds(distributionSpuId);
    setOpen(true);
    setIsAdd(false);
  }, []);

  const handleBatchModifyPrice = useCallback(() => {
    const selectedRowKeys =
      tableRef.current?.getSelectedRows()?.selectedRowKeys;
    if (selectedRowKeys?.length) {
      handleModifyPrice(selectedRowKeys);
    } else {
      message.warning('请勾选商品');
    }
  }, [handleModifyPrice]);

  const handleCleanPrice = useCallback(
    async (ids: string[]) => {
      Modal.confirm({
        title: '温馨提示',
        content: (
          <Flex vertical gap={8}>
            <Typography.Text>确认清空所选商品控价设置吗？</Typography.Text>
            <Typography.Text className="text-description">
              清空后，商品将取消控价，不再显示控价信息
            </Typography.Text>
          </Flex>
        ),
        onOk: async () => {
          const response = await net.fetch(
            basicGoodsPriceControlSetting({
              priceControlRequests: ids?.map((distributionSpuId) => ({
                goodsSpuId: distributionSpuId,
                controlPriceRangeList: [],
              })),
            }),
          );
          if (response.success) {
            message.success('清除成功');
            reloadTable();
          }
        },
      });
    },
    [reloadTable],
  );

  const handleBatchClearPrice = useCallback(async () => {
    const selectedRowKeys =
      tableRef.current?.getSelectedRows()?.selectedRowKeys;
    if (selectedRowKeys?.length) {
      handleCleanPrice(selectedRowKeys);
    } else {
      message.warning('请勾选商品');
    }
  }, [handleCleanPrice]);

  const { columns } = useColumns({ handleModifyPrice, handleCleanPrice });

  const { searchColumns } = useSearchColumns();

  const leftToolbar = useMemo(() => {
    return (
      <Space>
        <AddPlatformInfoModal
          distributionTypes={[
            GoodsSkuDistributionType.商品,
            GoodsSkuDistributionType.组合,
          ]}
          trigger={(onClick) => {
            return (
              <Button
                type="primary"
                authId="712"
                icon={<PlusOutlined />}
                onClick={onClick}
              >
                添加控价商品
              </Button>
            );
          }}
          onOk={handleSelectAddPlatformInfo}
          title="添加控价商品"
          tableId="1747808957"
          selectionType="checkbox"
        />
        <Button authId="713" onClick={handleBatchModifyPrice}>
          批量修改控价
        </Button>
        <Button authId="713" onClick={handleBatchClearPrice}>
          批量清除控价
        </Button>
      </Space>
    );
  }, [
    handleBatchModifyPrice,
    handleBatchClearPrice,
    handleSelectAddPlatformInfo,
  ]);

  return (
    <Flex vertical className="flex-1">
      <BizTable
        requestConfig={{
          api: {
            url: basicGoodsPriceControlPageUrl,
          },
        }}
        table={{
          id: '1733454476800',
          columns,
          tableRef,
          rowKey: 'goodsSpuId',
          rowSelection: {
            type: 'checkbox',
            fixed: 'left',
          },
          wrapperClassName: 'px-sm',
        }}
        search={{
          searchColumns,
        }}
        toolbar={{
          left: leftToolbar,
        }}
      />
      <SetCommodityPriceModal
        isAdd={isAdd}
        open={open}
        distributionSpuIds={distributionSpuIds}
        onClose={onClosePriceModal}
        reloadTable={reloadTable}
      />
    </Flex>
  );
};

export default CommodityPriceControlManagement;
