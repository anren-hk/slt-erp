import { useMemo, type ReactElement } from 'react';
import type { StrategyListProps } from './StrategyList.types';
import { Button, Condition, Flex } from '@slt/base-ui';
import { BatchDropdown, BizTable } from '@slt/biz-ui';
import { useStrategyList } from './useStrategyList';
import { omsOrderStrategySelectPageList } from '@slt/services';
import { useUserInfo } from '@/store/system';

export const StrategyList = (props: StrategyListProps) => {
  const userInfo = useUserInfo();
  const {
    tableRef,
    strategyType,
    columns,
    searchColumns,
    tableId,
    hideBatchAction,
    formInitialValues,
    addAuthId,
    reload,
    onAdd,
    mutateBatchEnable,
    mutateBatchDisable,
  } = useStrategyList({ ...props, isOperate: userInfo?.showPersonalCenter });

  const leftToolbar = useMemo((): ReactElement => {
    return (
      <Flex gap={8}>
        <Condition visible={userInfo?.showPersonalCenter}>
          <Button
            color="primary"
            variant="solid"
            authId={addAuthId}
            onClick={onAdd}
          >
            新增策略
          </Button>
        </Condition>
        <Condition visible={userInfo?.showPersonalCenter}>
          {hideBatchAction ? null : (
            <BatchDropdown
              tableRef={tableRef}
              reload={reload}
              enableProps={{
                batchResult: false,
                onConfirm: (ids) => {
                  return mutateBatchEnable({
                    ids: ids.map((id) => String(id)),
                    enable: true,
                    strategyType,
                  });
                },
              }}
              disableProps={{
                batchResult: false,
                onConfirm: (ids) => {
                  return mutateBatchDisable({
                    ids: ids.map((id) => String(id)),
                    enable: false,
                    strategyType,
                  });
                },
              }}
            />
          )}
        </Condition>
      </Flex>
    );
  }, [
    userInfo?.showPersonalCenter,
    addAuthId,
    onAdd,
    hideBatchAction,
    tableRef,
    reload,
    mutateBatchEnable,
    strategyType,
    mutateBatchDisable,
  ]);

  return (
    <div className="flex-1">
      <BizTable
        table={{
          id: tableId,
          tableRef,
          columns,
          rowKey: 'id',
          rowSelection: hideBatchAction ? false : { type: 'checkbox' },
          wrapperClassName: 'px-sm',
        }}
        search={{
          searchColumns,
          initialValues: formInitialValues,
        }}
        toolbar={{ left: leftToolbar }}
        requestConfig={{
          api: omsOrderStrategySelectPageList,
          extraParams: { strategyType },
        }}
      />
    </div>
  );
};
