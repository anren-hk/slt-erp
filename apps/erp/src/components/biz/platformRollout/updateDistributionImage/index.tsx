import {
  Modal,
  Flex,
  Typography,
  Alert,
  msgInfo,
  Tabs,
  GoodsImage,
  Table,
} from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';

import { DistributionOperationType } from '@slt/utils';
import { defaultEmptySelectMessage, windowOpen } from '@slt/utils';
import type {
  PlatformRolloutWayEnum,
  UpdateMaterialReviewItem,
} from '@slt/services';
import {
  basicPlatformRolloutSupportTypes,
  basicPlatformRolloutUpdateMaterialReview,
  basicPlatformRolloutExecuteMaterial,
} from '@slt/services';
import type { CommonRecord } from '@slt/base-utils';
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
} from 'react';
import { type BizTableRef } from '@slt/biz-ui';
import { net } from '@slt/net';
import { useRequest, useSetState } from 'ahooks';
import { ExecuteRolloutModal } from '../executeRollout/ExecuteRolloutModal';
import { routerMap } from '@/router/routerMap';
import { useOpenTab } from '@/hooks/useOpenTab';

type Props = {
  modalTitle: string;
  description: string;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  rolloutWay: PlatformRolloutWayEnum;
  setFullLoading?: Dispatch<boolean>;
  optType: DistributionOperationType;
};

enum UpdateConfirmTab {
  '可更新店铺商品' = 'success',
  '不可更新店铺商品' = 'fail',
}

export const UpdateDistributionImage = (props: Props) => {
  const {
    modalTitle = '',
    tableRef,
    description,
    rolloutWay,
    setFullLoading,
    optType,
  } = props;

  const { openTab } = useOpenTab();
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);

  const executeRolloutModalRef = useRef<{
    showModal: () => void;
  }>(null);

  const [dataSource, setDataSource] = useSetState<{
    success: Array<UpdateMaterialReviewItem>;
    fail: Array<UpdateMaterialReviewItem>;
  }>({
    success: [],
    fail: [],
  });
  const [activeTabKey, setActiveTabKey] = useState<UpdateConfirmTab>(
    UpdateConfirmTab.可更新店铺商品,
  );
  const [taskIds, setTaskIds] = useState<Array<string>>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const { mutate: executeMaterial, isMutating } = useMutation(
    basicPlatformRolloutExecuteMaterial,
  );

  const { data: supportedPlatforms } = useQuery(
    basicPlatformRolloutSupportTypes(),
    {
      queryOptions: {
        enabled: modalOpen,
      },
    },
  );

  const { runAsync, loading } = useRequest(
    (params: { targetIds: string[]; optType: number; rolloutWay: number }) =>
      net.fetch(basicPlatformRolloutUpdateMaterialReview(params)),
    {
      manual: true,
      onSuccess: (res) => {
        if (res.data) {
          const { successList, failList, allRollout } = res.data;
          if (!allRollout) {
            msgInfo('系统已自动过滤未铺过货的商品');
          }

          setDataSource({
            success: successList,
            fail: failList,
          });
          setModalOpen(true);
        }
      },
    },
  );

  useEffect(() => {
    setFullLoading?.(loading);
  }, [loading]);

  const showModal = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (!selectedRows?.length) {
      msgInfo(defaultEmptySelectMessage);
      return;
    }

    runAsync({
      targetIds: selectedRows?.map((item) => item.id as string),
      optType,
      rolloutWay,
    });
  }, [optType, rolloutWay, runAsync, tableRef]);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setSelectedRowKeys([]);
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selectedRowKeys?.length) {
      msgInfo('请至少勾选一条数据');
      return;
    }

    executeMaterial({
      materialReqs: dataSource.success
        .filter((item) => selectedRowKeys.includes(item.platformSpuId))
        .map((item) => ({
          platformType: item.platformType,
          shopId: item.shopId,
          platformSpuId: item.platformSpuId,
          distributionSpuId: item.distributionSpuId,
          targetId: item.targetId,
        })),
      optType,
      rolloutWay,
    })
      .then((res) => {
        const { taskIds } = res.data ?? {};
        if (taskIds?.length) {
          setTaskIds(taskIds);
          executeRolloutModalRef.current?.showModal();
        }
      })
      .catch(() => {});
    closeModal();
  }, [
    closeModal,
    dataSource.success,
    executeMaterial,
    optType,
    rolloutWay,
    selectedRowKeys,
    tableRef,
  ]);

  const columns = useMemo(() => {
    return [
      {
        width: 'rowIndex',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        render: (val, record, idx: number) => idx + 1,
      },
      {
        title: '商品编码',
        key: 'distributionSpuCode',
      },
      {
        title: '资料名称',
        key: 'distributionSpuName',
      },
      {
        title: '已铺货店铺',
        key: 'platformType',
        render: (
          text: number,
          record: { platformType: number; shopName: string },
        ) => {
          const url = supportedPlatforms?.find(
            (item) => Number(item.key) === record.platformType,
          )?.extra;
          return (
            <Flex gap={8} align="center">
              <GoodsImage src={url || ''} size="small" preview={false} />
              <Typography.Text>{record.shopName}</Typography.Text>
            </Flex>
          );
        },
      },
      {
        title: '店铺商品ID',
        key: 'platformSpuId',
      },
      {
        title: '店铺商品编码',
        key: 'platformSpuCode',
      },
      {
        title: '店铺商品名称',
        key: 'platformSpuName',
      },
      ...(activeTabKey === UpdateConfirmTab.可更新店铺商品
        ? [
            {
              title: `${optType === DistributionOperationType.更新详情图 ? '原详情图' : '原主图'}`,
              key: 'sourceImageList',
              render: (text: number, record: { sourceImageList: string[] }) => {
                if (!record.sourceImageList) {
                  return '-';
                }

                return (
                  <Flex gap={8} align="center">
                    {record.sourceImageList?.map((url) => {
                      return (
                        <GoodsImage
                          key={url}
                          src={url || ''}
                          size="small"
                          preview
                        />
                      );
                    })}
                  </Flex>
                );
              },
            },
          ]
        : []),
      ...(activeTabKey === UpdateConfirmTab.可更新店铺商品
        ? [
            {
              title: '修改后',
              key: 'platformSpuName',
              render: (text: number, record: { targetImageList: string[] }) => {
                if (!record.targetImageList) {
                  return '-';
                }

                return (
                  <Flex gap={8} align="center">
                    {record.targetImageList?.map((url) => {
                      return (
                        <GoodsImage
                          key={url}
                          src={url || ''}
                          size="small"
                          preview
                        />
                      );
                    })}
                  </Flex>
                );
              },
            },
          ]
        : []),
      ...(activeTabKey === UpdateConfirmTab.不可更新店铺商品
        ? [
            {
              title: '不可更新原因',
              key: 'reason',
              width: 'remark',
            },
          ]
        : []),
    ];
  }, [activeTabKey, supportedPlatforms]);

  return (
    <Fragment>
      <Typography.Text onClick={showModal}>{modalTitle}</Typography.Text>
      <Modal
        open={modalOpen}
        onCancel={closeModal}
        title={modalTitle}
        type="edit"
        size="xxl"
        loading={isMutating}
        okText="立即更新"
        onOk={handleConfirm}
      >
        <Alert message={description} />
        <Tabs
          items={[
            {
              label: `可更新店铺商品 (${dataSource.success.length})`,
              key: UpdateConfirmTab['可更新店铺商品'],
              children: (
                <Table
                  id="updateDistributionImage"
                  scroll={{ y: 300 }}
                  rowSelection={{
                    type: 'checkbox',
                    selectedRowKeys: selectedRowKeys,
                    onChange: (selectedRowKeys) => {
                      setSelectedRowKeys(selectedRowKeys as string[]);
                    },
                  }}
                  rowKey="platformSpuId"
                  columns={columns}
                  dataSource={dataSource.success}
                  pagination={false}
                />
              ),
            },
            {
              label: `不可更新店铺商品 (${dataSource.fail.length})`,
              key: UpdateConfirmTab['不可更新店铺商品'],
              children: (
                <Table
                  id="noUpdateDistributionImage"
                  scroll={{ y: 300 }}
                  columns={columns}
                  dataSource={dataSource.fail}
                  pagination={false}
                />
              ),
            },
          ]}
          activeKey={activeTabKey}
          onChange={(key) => {
            setActiveTabKey(key as UpdateConfirmTab);
          }}
          destroyInactiveTabPane
        />
      </Modal>
      <ExecuteRolloutModal
        modalTitle="更新已铺货商品主图"
        ref={executeRolloutModalRef}
        taskIdArr={taskIds}
        inProgressCloseBtnText="关闭"
        confirmText="查看结果"
        bottomTipsRender={
          <Typography.Text type="secondary">
            可以前往
            <Typography.Link
              onClick={() => {
                openTab(routerMap.productListingMgmt.route, {
                  search: {
                    activeTab: 'eCommercePlatformListingRecords',
                  },
                });
              }}
            >
              【电商平台铺货记录】
            </Typography.Link>
            查看历史记录
          </Typography.Text>
        }
      />
    </Fragment>
  );
};
