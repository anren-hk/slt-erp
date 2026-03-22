import { Button, msgWarn, Space, Typography, Flex } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { BizTable, OperationConfirm, type BizTableRef } from '@slt/biz-ui';
import {
  bmsMarketGoodsSpuBossSearch,
  bmsMarketGoodsSpuConfirmReview,
} from '@slt/services';
import { useRef, useCallback, useEffect } from 'react';
import { useApprovalList } from './useApprovalList';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { ModifyAbnormalModal } from './components/ModifyAbnormalModal';
import { OnlineStatusEnum, SearchByEnum } from './constants';
import { useMutation } from '@slt/net-query';

type ApprovalListProps = {
  onlineStatus: OnlineStatusEnum;
};

/**
 * 待审核列表
 */
export const ApprovalList = ({ onlineStatus }: ApprovalListProps) => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const { mutate: confirmReview } = useMutation(bmsMarketGoodsSpuConfirmReview);

  useEffect(() => {
    if (onlineStatus === OnlineStatusEnum['待审核']) {
      tableRef.current?.reload();
    }
  }, [onlineStatus]);

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  const reloadTable = useCallback(() => {
    tableRef.current?.reload();
  }, [tableRef]);

  const { searchColumns, tableColumns } = useApprovalList(
    tableRef,
    reloadTable,
  );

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

  const onConfirmReview = useCallback(async () => {
    return await confirmReview({ idList: getSelectedRowKeys() || [] });
  }, [confirmReview, getSelectedRowKeys]);
  return (
    <BizTable
      manualRequest
      requestConfig={{
        api: bmsMarketGoodsSpuBossSearch(),
        extraParams: {
          searchBy: 5, // 5 - 管理后台查询
          sortType: SearchByEnum['平台管理待审核商品排序'],
          onlineStatus: 1,
          auditStatus: 0,
        },
      }}
      table={{
        tableRef,
        rowKey: 'id',
        id: 'approvalList',
        columns: tableColumns,
        wrapperClassName: 'h-full px-sm',
        rowSelection: { type: 'checkbox' },
      }}
      toolbar={{
        left: (
          <Space>
            <OperationConfirm
              batchResult={false}
              successMsg="操作成功"
              reload={reloadTable}
              tableRef={tableRef}
              modalProps={{
                title: '确定提交审核吗？',
                content: (
                  <Flex vertical gap={4}>
                    <Typography.Text>
                      确认后，
                      实际有异常商品将从选品市场下架，并通过短信通知供应商。
                    </Typography.Text>
                  </Flex>
                ),
                type: 'info',
              }}
              onConfirm={onConfirmReview}
            >
              {(onClick) => {
                const onClickWithBeforeTrigger = () => {
                  if (onBeforeTrigger()) {
                    onClick();
                  }
                };
                return (
                  <Button
                    authId="866"
                    type="primary"
                    onClick={onClickWithBeforeTrigger}
                  >
                    确认审核
                  </Button>
                );
              }}
            </OperationConfirm>
            <ModifyAbnormalModal
              tableRef={tableRef}
              reloadTable={reloadTable}
              onBeforeTrigger={onBeforeTrigger}
              trigger={
                <Button
                  authId={{
                    authId: '867',
                    authType: 'disabled',
                  }}
                >
                  修改异常
                </Button>
              }
            />
          </Space>
        ),
      }}
      showRowIndex
      search={{
        searchColumns,
      }}
    />
  );
};
