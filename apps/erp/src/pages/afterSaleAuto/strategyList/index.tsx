import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { Flex, Typography, useAuthProps } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { omsAfterSaleStrategyList } from '@slt/services';
import StrategySelector from '../components/StrategySelector';
import { AfterSaleStrategyType, STRATEGY_OPTIONS } from '../constant';
import { AfterSaleAutoPermissionEnum } from '../permission';
import { useColumns } from './useColumns';

const StrategyList = () => {
  const { openTab } = useOpenTab();
  const { searchColumns, columns, tableRef } = useColumns();
  const { hasAuth: addPermission } = useAuthProps({
    authId: AfterSaleAutoPermissionEnum.创建,
  });
  return (
    <Flex gap={8} className="h-full">
      <Flex vertical className="min-w-0 flex-1">
        <BizTable
          table={{
            id: 'afterSaleAutoStrategyList',
            columns,
            rowKey: 'id',
            tableRef,
            rowSelection: false,
            wrapperClassName: 'px-sm',
          }}
          search={{
            searchColumns,
            initialValues: {
              templateTypeList: [
                AfterSaleStrategyType.AUTO_REFUND_AFTER_RETURN,
              ],
            },
          }}
          requestConfig={{
            api: omsAfterSaleStrategyList,
            extraParams: {},
          }}
        />
      </Flex>
      {addPermission ? (
        <Flex
          vertical
          gap={16}
          className="h-full w-[312px] shrink-0 bg-white p-base py-sm"
        >
          <Typography.Text className="text-lg font-strong">
            策略模板
          </Typography.Text>
          <StrategySelector
            options={STRATEGY_OPTIONS.filter((e) => !e.disabled)}
            onCreateStrategy={(v) => {
              openTab(routerMap.afterSaleAutoStrategyAdd.route, {
                search: {
                  type: v,
                },
              });
            }}
          />
        </Flex>
      ) : null}
    </Flex>
  );
};

export default StrategyList;
