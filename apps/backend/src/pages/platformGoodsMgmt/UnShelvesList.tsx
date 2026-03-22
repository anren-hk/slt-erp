import { BizTable } from '@slt/biz-ui';
import { bmsMarketGoodsSpuBossSearch } from '@slt/services';
import { useShelvesList } from './useShelvesList';
import { OnlineStatusEnum, SearchByEnum } from './constants';

type UnShelvesListProps = {
  onlineStatus: OnlineStatusEnum;
};

/**
 * 已下架 列表
 */
export const UnShelvesList = ({ onlineStatus }: UnShelvesListProps) => {
  const { searchColumns, tableColumns, unShelvesTableRef } = useShelvesList(
    onlineStatus,
    'unShelves',
  );

  return (
    <BizTable
      manualRequest
      requestConfig={{
        api: bmsMarketGoodsSpuBossSearch(),
        extraParams: {
          onlineStatus: OnlineStatusEnum['下架'],
          sortType: SearchByEnum['平台管理下架商品排序'],
          searchBy: 5, // 5 - 管理后台查询
        },
      }}
      table={{
        tableRef: unShelvesTableRef,
        rowKey: 'id',
        id: 'unShelvesList',
        columns: tableColumns,
        rowSelection: { type: 'checkbox' },
        wrapperClassName: 'px-sm',
      }}
      showRowIndex
      search={{
        searchColumns,
      }}
    />
  );
};
