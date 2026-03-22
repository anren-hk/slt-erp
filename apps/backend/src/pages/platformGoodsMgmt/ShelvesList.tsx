import { BizTable } from '@slt/biz-ui';
import { bmsMarketGoodsSpuBossSearch } from '@slt/services';
import { useShelvesList } from './useShelvesList';
import { OnlineStatusEnum, SearchByEnum } from './constants';
import { ShelvesActions } from './components/ShelvesActions';

type ShelvesListProps = {
  onlineStatus: OnlineStatusEnum;
};

/**
 * 已上架架 列表
 */
export const ShelvesList = ({ onlineStatus }: ShelvesListProps) => {
  const { searchColumns, tableColumns, shelvesTableRef } = useShelvesList(
    onlineStatus,
    'shelves',
  );

  return (
    <BizTable
      manualRequest
      requestConfig={{
        api: bmsMarketGoodsSpuBossSearch(),
        extraParams: {
          onlineStatus: OnlineStatusEnum['上架'],
          sortType: SearchByEnum['平台管理上架商品排序'],
          searchBy: 5, // 5 - 管理后台查询
        },
      }}
      table={{
        tableRef: shelvesTableRef,
        rowKey: 'id',
        id: 'shelvesList',
        columns: tableColumns,
        rowSelection: { type: 'checkbox' },
        wrapperClassName: 'px-sm',
      }}
      toolbar={{
        left: <ShelvesActions tableRef={shelvesTableRef} />,
      }}
      showRowIndex
      search={{
        searchColumns,
      }}
    />
  );
};
