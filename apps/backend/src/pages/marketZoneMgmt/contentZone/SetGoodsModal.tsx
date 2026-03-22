import {
  Button,
  Flex,
  message,
  Modal,
  Space,
  Table,
  Typography,
  type TablePaginationConfig,
} from '@slt/base-ui';
import { defaultAllTablePagination, defaultPagination } from '@slt/base-utils';
import { AddMarketGoodsModal } from '@slt/biz-ui';
import {
  useQuery,
  useQueryClient,
  type NetQueryDataType,
} from '@slt/net-query';
import type {
  BmsContentZoneBossPageVO,
  BmsContentZoneDetailBossPageMarketParams,
  BmsContentZoneDetailBossPageMarketVO,
  BmsContentZoneDetailBossSaveParams,
  BmsContentZoneDetailBossSortParams,
  MarketGoodsSpuBossVO,
} from '@slt/services';
import {
  bmsContentZoneDetailBossPageMarket,
  MarketContentTargetType,
  MarketGoodsSearchBy,
  MarketGoodsSortType,
} from '@slt/services';
import { defaultEmptySelectMessage } from '@slt/utils';
import { isNil } from 'lodash-es';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { handleMoveParams } from '../bannerZone/utils';
import { getGoodsModalTableColumns } from './columns';

type Props = {
  record: BmsContentZoneBossPageVO;
  reloadRoot: () => Promise<void>;
  mutateContentZoneDetailSave: (
    data: BmsContentZoneDetailBossSaveParams,
  ) => Promise<NetQueryDataType<boolean>>;
  mutateContentZoneDetailDelete: (data: {
    ids: Array<string>;
    targetType: MarketContentTargetType;
  }) => Promise<NetQueryDataType<boolean>>;
  mutateContentZoneDetailSort: (
    data: BmsContentZoneDetailBossSortParams,
  ) => Promise<NetQueryDataType<boolean>>;
};

/**
 * @description 设置商品
 * @author anye
 * @date 2024-12-17
 */
export const SetGoodsModal = (props: Props) => {
  const {
    record,
    reloadRoot,
    mutateContentZoneDetailSave,
    mutateContentZoneDetailSort,
    mutateContentZoneDetailDelete,
  } = props;
  const { id: contentZoneId } = record;

  const [modalOpen, setModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(defaultPagination.pageSize);
  const [dataSource, setDataSource] = useState<
    Array<BmsContentZoneDetailBossPageMarketVO>
  >([]);
  const [selectedRows, setSelectedRows] = useState<
    Array<BmsContentZoneDetailBossPageMarketVO>
  >([]);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const queryClient = useQueryClient();

  const queryParams = useMemo((): BmsContentZoneDetailBossPageMarketParams => {
    return {
      contentZoneId,
      page: defaultAllTablePagination.currentPage,
      pageSize: defaultAllTablePagination.pageSize,
    };
  }, [contentZoneId]);

  const {
    data: pageData,
    isLoading,
    queryKey,
    reload: reloadPageData,
  } = useQuery(bmsContentZoneDetailBossPageMarket(queryParams), {
    queryOptions: { enabled: modalOpen },
    noCache: true,
  });

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((r) => r.id);
  }, [selectedRows]);

  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setTimeout(() => {
      queryClient.setQueryData(queryKey, null);
    }, 0);
    setSelectedRows([]);
    setDataSource([]);
    setCurrentPage(defaultPagination.current);
    setPageSize(defaultPagination.pageSize);
  }, [queryClient, queryKey]);

  /** 置顶/上移/下移 */
  const handleMove = useCallback(
    async (p: {
      record: BmsContentZoneDetailBossPageMarketVO;
      index: number;
      opt: 'up' | 'down' | 'top';
    }) => {
      const { record, index, opt } = p;

      const { data } = await mutateContentZoneDetailSort({
        ...handleMoveParams({ index, opt, dataSource }),
        curIdList: [record.id],
        type: MarketContentTargetType['平台商品'],
      });

      if (data) {
        reloadPageData();
      }
    },
    [dataSource, mutateContentZoneDetailSort, reloadPageData],
  );

  /** 删除 */
  const handleDelete = useCallback(
    async (ids: Array<string>) => {
      setDeleteLoading(true);
      const { data } = await mutateContentZoneDetailDelete({
        ids,
        targetType: MarketContentTargetType['平台商品'],
      });
      setDeleteLoading(false);

      if (data) {
        setDataSource((prev) => prev.filter((r) => !ids.includes(r.id)));
        message.success('移除成功');
      }
    },
    [mutateContentZoneDetailDelete],
  );

  const onChangePagination = useCallback(
    (currentPage: number, pageSize: number) => {
      setCurrentPage(currentPage);
      setPageSize(pageSize);
    },
    [],
  );

  const onSelectGoods = useCallback(
    async (list: Array<MarketGoodsSpuBossVO>) => {
      const targetIds = list.map((r) => r.id);

      const { data } = await mutateContentZoneDetailSave({
        contentZoneId,
        targetType: MarketContentTargetType['平台商品'],
        targetIds,
      });

      if (data) {
        message.success('添加成功');
        reloadRoot();
        reloadPageData();
      }
    },
    [contentZoneId, mutateContentZoneDetailSave, reloadPageData, reloadRoot],
  );

  const tableColumns = useMemo(() => {
    return getGoodsModalTableColumns({
      dataSource,
      handleMove,
      handleDelete,
    });
  }, [dataSource, handleDelete, handleMove]);

  const pagination = useMemo((): TablePaginationConfig => {
    return {
      ...defaultPagination,
      current: currentPage,
      pageSize,
      total: pageData?.total || defaultPagination.total,
      onChange: onChangePagination,
    };
  }, [currentPage, onChangePagination, pageData?.total, pageSize]);

  useEffect(() => {
    if (!isNil(pageData?.list)) {
      setDataSource(pageData.list);
    }
  }, [pageData?.list]);

  return (
    <Fragment>
      <Typography.Link authId="859" onClick={showModal}>
        设置商品
      </Typography.Link>

      <Modal
        title="设置商品"
        type="edit"
        size="l"
        open={modalOpen}
        destroyOnClose
        footer={false}
        onCancel={closeModal}
      >
        <Flex vertical>
          <Flex vertical={false} align="center" justify="space-between">
            <Space>
              <AddMarketGoodsModal
                title="添加商品"
                trigger={(onClick) => {
                  return (
                    <Button type="primary" onClick={onClick}>
                      添加商品
                    </Button>
                  );
                }}
                tableId="1734428876"
                selectionType="checkbox"
                extraParams={{
                  searchBy: MarketGoodsSearchBy['管理后台查询'],
                  onlineStatus: 1,
                  sortType: MarketGoodsSortType.BossOnline,
                }}
                echoData={() => {
                  return dataSource.map(
                    (r): MarketGoodsSpuBossVO => ({
                      id: r.targetId,
                      platformDistributionSpuName:
                        r.platformDistributionSpuName,
                    }),
                  );
                }}
                onOk={onSelectGoods}
              />

              <Button
                type="default"
                loading={deleteLoading}
                onClick={() => {
                  if (!selectedRowKeys.length) {
                    message.info(defaultEmptySelectMessage);
                    return;
                  }

                  handleDelete(selectedRowKeys);
                }}
              >
                批量移除
              </Button>
            </Space>
          </Flex>

          <div className="mt-sm flex-1">
            <Table
              id="1734427446"
              dataSource={dataSource}
              columns={tableColumns}
              pagination={pagination}
              loading={isLoading}
              scroll={{ y: '400px' }}
              resizableHeader={false}
              rowKey="id"
              rowSelection={{
                type: 'checkbox',
                selectedRowKeys,
                onChange: (_keys, rows) => {
                  setSelectedRows(rows);
                },
              }}
            />
          </div>
        </Flex>
      </Modal>
    </Fragment>
  );
};
