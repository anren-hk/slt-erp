import type { DragEndEvent } from '@dnd-kit/core';
import type { ColumnsType } from '@slt/base-ui';
import {
  Modal,
  SortTable,
  Typography,
  Image,
  msgSuccess,
  Flex,
  Tag,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  bmsMarketGoodsSpuGoodsUnpin,
  bmsMarketGoodsSpuListStickyGoods,
  bmsMarketGoodsSpuSort,
  type GoodsStickVO,
} from '@slt/services';
import { useCallback, useMemo, useState } from 'react';
import { ErpPublishUrlEnum } from '../constants';
import { DistributionTypeEnum } from '@slt/utils';

type TopGoodsSortModalProps = {
  reloadTable: () => void;
};

export const TopGoodsSortModal = ({ reloadTable }: TopGoodsSortModalProps) => {
  const [dataSource, setDataSource] = useState<GoodsStickVO[]>([]);

  const { mutate: onTopGoods, isMutating } = useMutation(
    bmsMarketGoodsSpuListStickyGoods,
  );
  const { mutate: onUnpinGoods } = useMutation(bmsMarketGoodsSpuGoodsUnpin);
  const { mutate: onSortGoods } = useMutation(bmsMarketGoodsSpuSort);

  const handleInitData = useCallback(async () => {
    const res = await onTopGoods();
    setDataSource(res.data ?? []);
  }, [onTopGoods]);

  const handleSortGoods = useCallback(
    async ({ active }: DragEndEvent, sortedDataSource: GoodsStickVO[] = []) => {
      const activeId = active?.id;
      const activeIndex = sortedDataSource.findIndex(
        (item) => item.id === activeId,
      );

      if (activeIndex > -1) {
        setDataSource(sortedDataSource);

        const preItem = sortedDataSource[activeIndex - 1]?.id;
        const nextItem = sortedDataSource[activeIndex + 1]?.id;

        const params = {
          cur: [activeId as string],
          next: nextItem,
          pre: preItem,
        };

        const res = await onSortGoods(params);
        if (res.success) {
          handleInitData();
          reloadTable();
          msgSuccess('排序成功');
        }
      }
    },
    [handleInitData, onSortGoods, reloadTable],
  );

  const handleUnpinGoods = useCallback(
    async (id?: string) => {
      if (!id) {
        return;
      }

      const res = await onUnpinGoods({ idList: [id] });
      if (res.success) {
        handleInitData();
        reloadTable();
        msgSuccess('取消置顶成功');
      }
    },
    [handleInitData, onUnpinGoods, reloadTable],
  );

  const beforeTrigger = useCallback(async () => {
    await handleInitData();

    return true;
  }, [handleInitData]);

  const handleGoodsCardClick = (data: GoodsStickVO) => {
    window.open(
      `${window.location.origin.replace('boss', 'work')}/goodsDetail?id=${data.id || ''}`,
    );
  };

  const tableColumns: ColumnsType<GoodsStickVO> = useMemo(() => {
    return [
      {
        title: '序号',
        dataIndex: 'index',
        render: (_, record, index) => {
          return <Typography.Text>{index + 1}</Typography.Text>;
        },
      },
      {
        title: '主图',
        dataIndex: 'mainFirstImg',
        render: (text) => {
          return text ? <Image src={text} width={40} height={40} /> : '-';
        },
      },
      {
        title: '商品编码',
        dataIndex: 'platformDistributionSpuNo',
        render: (text, record) => {
          if (!text) {
            return undefined;
          }

          return (
            <Flex title={text}>
              {record.distributionType ===
              `${DistributionTypeEnum.Distribution}` ? (
                <Tag color="blue">分销</Tag>
              ) : null}
              <Typography.Text className="line-clamp-1 w-0 flex-1" ellipsis>
                {text}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '资料名称',
        dataIndex: 'platformDistributionSpuName',
        width: 200,
        render: (text, record) => {
          return text ? (
            <Typography.Link onClick={() => handleGoodsCardClick(record)}>
              {text}
            </Typography.Link>
          ) : (
            '-'
          );
        },
      },
      {
        title: '图书名称',
        dataIndex: 'bookName',
      },
      {
        title: '选品市场分类',
        dataIndex: 'categoryName',
      },
      {
        title: '上架时间',
        dataIndex: 'onlineTime',
      },
      {
        title: '操作',
        dataIndex: 'operation',
        render: (_, record) => {
          const { id } = record;
          return (
            <Typography.Link onClick={() => handleUnpinGoods(id)}>
              取消置顶
            </Typography.Link>
          );
        },
      },
    ];
  }, [handleUnpinGoods]);

  return (
    <Modal
      type="edit"
      title="置顶商品排序"
      size="l"
      footer={false}
      onBeforeTrigger={beforeTrigger}
      trigger={<Typography.Link>置顶商品排序</Typography.Link>}
    >
      <Typography.Text type="secondary">
        已经置顶<Typography.Link> {dataSource.length ?? 0} </Typography.Link>
        个商品,拖动商品可以进行排序
      </Typography.Text>
      <div className="mb-xs h-[1px] w-full" />
      <SortTable
        rowKey="id"
        loading={isMutating}
        columns={tableColumns}
        dataSource={dataSource || []}
        onDragEnd={handleSortGoods}
        pagination={false}
        id="top_goods_sort_table"
      />
    </Modal>
  );
};
