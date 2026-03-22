import { AddCustomerModal } from '@/components/biz';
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
import {
  useQuery,
  useQueryClient,
  type NetQueryDataType,
} from '@slt/net-query';
import {
  bmsContentZoneDetailBossPageSupplier,
  MarketContentTargetType,
  type BmsContentZoneBossPageVO,
  type BmsContentZoneDetailBossPageSupplierParams,
  type BmsContentZoneDetailBossPageSupplierVO,
  type BmsContentZoneDetailBossSaveParams,
  type BmsContentZoneDetailBossSortParams,
  type BossCustomerManagePageVO,
} from '@slt/services';
import { defaultEmptySelectMessage } from '@slt/utils';
import { isNil } from 'lodash-es';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { handleMoveParams } from '../bannerZone/utils';
import { getSupplierModalTableColumns } from './columns';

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
 * @description 设置供应商
 * @author anye
 * @date 2024-12-16
 */
export const SetSupplierModal = (props: Props) => {
  const {
    record,
    reloadRoot,
    mutateContentZoneDetailSave,
    mutateContentZoneDetailDelete,
    mutateContentZoneDetailSort,
  } = props;
  const { id: contentZoneId } = record;

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<
    Array<BmsContentZoneDetailBossPageSupplierVO>
  >([]);
  const [currentPage, setCurrentPage] = useState(defaultPagination.current);
  const [pageSize, setPageSize] = useState(defaultPagination.pageSize);
  const [dataSource, setDataSource] = useState<
    Array<BmsContentZoneDetailBossPageSupplierVO>
  >([]);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const queryClient = useQueryClient();

  const selectedRowKeys = useMemo(() => {
    return selectedRows.map((r) => r.id);
  }, [selectedRows]);

  const queryParams =
    useMemo((): BmsContentZoneDetailBossPageSupplierParams => {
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
  } = useQuery(bmsContentZoneDetailBossPageSupplier(queryParams), {
    queryOptions: { enabled: modalOpen },
    noCache: true,
  });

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

  const onChangePagination = useCallback(
    (currentPage: number, pageSize: number) => {
      setCurrentPage(currentPage);
      setPageSize(pageSize);
    },
    [],
  );

  const onSelectCustomer = useCallback(
    async (list: Array<BossCustomerManagePageVO>) => {
      const targetIds = list.map((r) => r.id);

      const { data } = await mutateContentZoneDetailSave({
        contentZoneId,
        targetType: MarketContentTargetType['供应商'],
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

  /** 置顶/上移/下移 */
  const handleMove = useCallback(
    async (p: {
      record: BmsContentZoneDetailBossPageSupplierVO;
      index: number;
      opt: 'up' | 'down' | 'top';
    }) => {
      const { record, index, opt } = p;

      const { data } = await mutateContentZoneDetailSort({
        ...handleMoveParams({ index, opt, dataSource }),
        curIdList: [record.id],
        type: MarketContentTargetType['供应商'],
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
        targetType: MarketContentTargetType['供应商'],
      });
      setDeleteLoading(false);

      if (data) {
        setDataSource((prev) => {
          return prev.filter((r) => !ids.includes(r.id));
        });
        message.success('移除成功');
      }
    },
    [mutateContentZoneDetailDelete],
  );

  const tableColumns = useMemo(() => {
    return getSupplierModalTableColumns({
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
  }, [currentPage, onChangePagination, pageSize, pageData?.total]);

  useEffect(() => {
    if (!isNil(pageData?.list)) {
      setDataSource(pageData.list);
    }
  }, [pageData?.list]);

  return (
    <Fragment>
      <Typography.Link authId="859" onClick={showModal}>
        设置供应商
      </Typography.Link>

      <Modal
        title="设置供应商"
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
              <AddCustomerModal
                trigger={(onClick) => {
                  return (
                    <Button type="primary" onClick={onClick}>
                      添加供应商
                    </Button>
                  );
                }}
                echoData={() => {
                  return dataSource.map(
                    (r): BossCustomerManagePageVO => ({
                      id: r.targetId,
                      tenantName: r.tenantName,
                      platformTagUnionList: r.platformTagList,
                    }),
                  );
                }}
                onOk={onSelectCustomer}
              />

              <Button
                type="default"
                loading={deleteLoading}
                onClick={() => {
                  if (!selectedRowKeys.length) {
                    message.info(defaultEmptySelectMessage);
                    return;
                  }

                  Modal.confirm({
                    title: '温馨提示',
                    content: '确认移除所选供应商吗？',
                    onOk: () => handleDelete(selectedRowKeys),
                  });
                }}
              >
                批量移除
              </Button>
            </Space>
          </Flex>

          <div className="mt-sm flex-1">
            <Table
              id="1734338141"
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
