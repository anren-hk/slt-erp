import { OrderStrategyType } from '@/components/biz';
import { useTabRefresh } from '@/hooks/useTabRefresh';
import { routerMap } from '@/router/routerMap';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useCallback, useRef } from 'react';
import { StrategyList } from '../orderStrategy/components/strategyList/StrategyList';
import type { StrategyListGetColumnsParams } from '../orderStrategy/components/strategyList/StrategyList.types';
import { getColumns, searchColumns } from './columns';

/**
 * @name 分销判断策略
 * @deprecated 该模块已被废弃，具体需求https://zentao.shuliantong.cn/story-view-627.html见第七条
 *
 */
const DistributeJudgeStrategyScreen = () => {
  const tableRef = useRef<BizTableRef<CommonRecord>>(null);

  const getTableColumns = useCallback(
    ({ onDelete, onEdit, onEnableChange }: StrategyListGetColumnsParams) =>
      getColumns({
        onDelete,
        onEdit,
        onEnable: onEnableChange,
      }),
    [],
  );

  useTabRefresh({
    refreshFunc: () => {
      tableRef.current?.reload();
    },
  });

  return (
    <StrategyList
      tableId="1732863475"
      addAuthId="832"
      tableRef={tableRef}
      hideBatchAction
      addStrategyRoute={routerMap.distributeJudgeStrategyAdd.route}
      editStrategyRoute={routerMap.distributeJudgeStrategyEdit.route}
      strategyType={OrderStrategyType['分销判断策略']}
      searchColumns={searchColumns}
      getColumns={getTableColumns}
    />
  );
};

export default DistributeJudgeStrategyScreen;
