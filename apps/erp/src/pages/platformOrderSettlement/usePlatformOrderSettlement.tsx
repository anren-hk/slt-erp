import {
  Flex,
  Modal,
  msgInfo,
  msgSuccess,
  msgWarn,
  Typography,
  useAuthProps,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformStatementManualStatement,
  stockPlatformStatementManualWriteOff,
  stockPlatformStatementSum,
  type PlatformStatementPageDataDTO,
  type PlatformStatementPageDataParams,
  type PlatformStatementSumDTO,
} from '@slt/services';
import { useCallback, useRef, useState } from 'react';
import type { ReconciliationRulesSetModalRef } from './components/reconciliationRulesSetModal/ReconciliationRulesSetModal.type';
import { StatementStatusEnum, WriteOffStatusEnum } from './data';
import dayjs from 'dayjs';
import { defaultDateFormat } from '@slt/base-utils';
import { authIdsMap } from '@/constants/authIds';
import { isNil } from 'lodash-es';

export const usePlatformOrderSettlement = () => {
  const tableRef = useRef<BizTableRef<PlatformStatementPageDataDTO>>(null);
  const rulesSetModalRef = useRef<ReconciliationRulesSetModalRef>(null);

  const { hasAuth } = useAuthProps({
    authId: authIdsMap.platformOrderSettlement.setRules,
  });

  const [statisticsInfo, setStatisticsInfo] =
    useState<PlatformStatementSumDTO>();
  const [refreshTime, setRefreshTime] = useState('');

  const { mutate: reconciliationAsync } = useMutation(
    stockPlatformStatementManualStatement,
  );
  const { mutate: fulfillmentAsync } = useMutation(
    stockPlatformStatementManualWriteOff,
  );
  const { mutate: queryStatisticsInfoAsync } = useMutation(
    stockPlatformStatementSum,
  );

  const handleReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  const handleShowRulesSetModal = useCallback(() => {
    if (hasAuth) {
      rulesSetModalRef.current?.showModal();
    } else {
      msgWarn('无该操作按钮权限，请联系管理员开通');
    }
  }, [hasAuth]);

  const handleQueryStatisticsInfo = useCallback(
    async (params: PlatformStatementPageDataParams) => {
      const res = await queryStatisticsInfoAsync(params);
      if (res.success && res.data) {
        setStatisticsInfo(res.data);
        setRefreshTime(dayjs().format(defaultDateFormat.time));
      }
    },
    [queryStatisticsInfoAsync],
  );

  /** 手工对账 */
  const handleReconciliation = useCallback(
    (ids: string[]) => {
      Modal.confirm({
        title: '提示',
        content: (
          <Flex vertical>
            <Typography.Text>确认手工标记对账完成吗？</Typography.Text>
            <Typography.Text>
              手工标记对账后系统会定时在9:00或13:00自动核销生成收款单
            </Typography.Text>
            <Typography.Text type="warning">
              注：仅支持对【对账状态=未对账、对账有差异】的订单做操作，其余状态的订单会自动过滤
            </Typography.Text>
          </Flex>
        ),
        onOk: () => {
          return new Promise((resolve, reject) => {
            void reconciliationAsync({ ids })
              .then((res) => {
                if (res.success) {
                  msgSuccess('操作成功');
                  resolve(true);
                  handleReload();
                } else {
                  reject(new Error('操作失败'));
                }
              })
              .catch(() => {
                reject(new Error('操作失败'));
              });
          });
        },
      });
    },
    [handleReload, reconciliationAsync],
  );

  const handleBatchReconciliation = useCallback(() => {
    const rows = tableRef.current?.getSelectedRows().selectedRows || [];

    if (!rows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const validRows = rows.filter(
      ({ billAmount, statementStatus }) =>
        !isNil(billAmount) && statementStatus !== StatementStatusEnum.已对账,
    );
    const ids = validRows.map((r) => r.id);
    if (!ids.length) {
      msgWarn('仅支持对【对账状态=未对账、对账有差异】订单做操作，请重新选择');
      return;
    }

    handleReconciliation(ids);
  }, [handleReconciliation]);

  /** 手工核销 */
  const handleFulfillment = useCallback(
    (ids: string[]) => {
      Modal.confirm({
        title: '提示',
        content: (
          <Flex vertical>
            <Typography.Text>确认手工核销吗？</Typography.Text>
            <Typography.Text>
              确认手工核销，系统会自动生成收款单来抵扣订单应收
            </Typography.Text>
            <Typography.Text type="warning">
              注：仅支持对【已对账且未核销+核销失败】的订单做操作，其余状态的订单会自动过滤
            </Typography.Text>
          </Flex>
        ),
        onOk: () => {
          return new Promise((resolve, reject) => {
            void fulfillmentAsync({ ids })
              .then((res) => {
                if (res.success) {
                  msgSuccess('操作成功');
                  resolve(true);
                  handleReload();
                } else {
                  reject(new Error('操作失败'));
                }
              })
              .catch(() => {
                reject(new Error('操作失败'));
              });
          });
        },
      });
    },
    [fulfillmentAsync, handleReload],
  );

  const handleBatchFulfillment = useCallback(() => {
    const rows = tableRef.current?.getSelectedRows().selectedRows || [];
    if (!rows.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const validRows = rows.filter(({ statementStatus, writeOffStatus }) => {
      return (
        statementStatus === StatementStatusEnum.已对账 &&
        writeOffStatus !== WriteOffStatusEnum.已核销
      );
    });
    const ids = validRows.map((r) => r.id);
    if (!ids.length) {
      msgWarn('仅支持对【已对账且未核销+核销失败】的订单做操作，请重新选择');
      return;
    }

    handleFulfillment(ids);
  }, [handleFulfillment]);

  return {
    tableRef,
    rulesSetModalRef,
    statisticsInfo,
    refreshTime,
    handleQueryStatisticsInfo,
    handleShowRulesSetModal,
    handleReconciliation,
    handleBatchReconciliation,
    handleFulfillment,
    handleBatchFulfillment,
  };
};
