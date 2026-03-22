import type { DragEndEvent } from '@dnd-kit/core';
import { Flex, message, Modal, SortTable, Typography } from '@slt/base-ui';
import { defaultAllTablePagination } from '@slt/base-utils';
import { useMutation, useQuery } from '@slt/net-query';
import {
  bmsDistributionMallListMallPinGoods,
  bmsDistributionMallSort,
  type DistributionMallSpuVO,
  type MarketGoodsSpuInMallVO,
} from '@slt/services';
import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useState,
  type ReactElement,
} from 'react';
import { getSortTopGoodsTableColumns } from './columns';
import type { SortTopGoodsModalRef } from './types';

type Props = {
  onClickBatchUntop: (p: {
    rows: Array<DistributionMallSpuVO> | undefined;
    isBatch: boolean;
    reload: () => void;
  }) => void;
  reload?: () => void;
};

/**
 * @description 置顶商品排序
 * @author anye
 * @date 2024-12-09
 */
export const SortTopGoodsModal = forwardRef<SortTopGoodsModalRef, Props>(
  (props, ref) => {
    const { onClickBatchUntop, reload } = props;

    const [modalOpen, setModalOpen] = useState(false);

    const {
      data: pinGoods,
      isLoading: pinGoodsLoading,
      reload: reloadPinGoods,
    } = useQuery(
      bmsDistributionMallListMallPinGoods({
        page: defaultAllTablePagination.currentPage,
        pageSize: defaultAllTablePagination.pageSize,
      }),
      {
        queryOptions: { enabled: modalOpen },
      },
    );

    const { mutate: mutateSortGoods } = useMutation(bmsDistributionMallSort);

    const showModal = useCallback(() => {
      setModalOpen(true);
    }, []);

    const closeModal = useCallback(() => {
      setModalOpen(false);
    }, []);

    const onTableDragEnd = useCallback(
      async (e: DragEndEvent, sorted: Array<MarketGoodsSpuInMallVO>) => {
        if (!e.active.id) {
          message.error('参数错误');
          return;
        }

        const activeId = String(e.active.id);
        const activeIndex = sorted.findIndex((r) => r.id === activeId);
        const prevId =
          activeIndex > 0 ? sorted.at(activeIndex - 1)?.id : undefined;
        const nextId =
          activeIndex < sorted.length - 1
            ? sorted.at(activeIndex + 1)?.id
            : undefined;

        const { data } = await mutateSortGoods({
          cur: [activeId],
          pre: prevId,
          next: nextId,
        });

        if (data) {
          reloadPinGoods();
          reload?.();
        }
      },
      [mutateSortGoods, reload, reloadPinGoods],
    );

    const renderUnpinNode = useCallback(
      (record: MarketGoodsSpuInMallVO): ReactElement => {
        return (
          <Typography.Link
            onClick={() => {
              onClickBatchUntop({
                rows: [record as DistributionMallSpuVO],
                isBatch: false,
                reload: reloadPinGoods,
              });
            }}
          >
            取消置顶
          </Typography.Link>
        );
      },
      [onClickBatchUntop, reloadPinGoods],
    );

    const tableColumns = useMemo(() => {
      return getSortTopGoodsTableColumns({ renderUnpinNode });
    }, [renderUnpinNode]);

    useImperativeHandle(ref, () => ({ showModal }));

    return (
      <Modal
        open={modalOpen}
        type="edit"
        title="置顶商品排序"
        destroyOnClose
        size="xl"
        footer={false}
        onCancel={closeModal}
      >
        <Flex vertical>
          <Typography.Text className="text-description">
            已经置顶
            <Typography.Text className="text-primary">
              &nbsp;{pinGoods?.list.length || 0}&nbsp;
            </Typography.Text>
            个商品，拖动商品可以进行排序
          </Typography.Text>

          <div className="mt-sm flex-1">
            <SortTable
              id="1735803198"
              dataSource={pinGoods?.list}
              columns={tableColumns}
              rowKey="id"
              loading={pinGoodsLoading}
              scroll={{ y: '400px' }}
              pagination={false}
              onDragEnd={onTableDragEnd}
            />
          </div>
        </Flex>
      </Modal>
    );
  },
);
