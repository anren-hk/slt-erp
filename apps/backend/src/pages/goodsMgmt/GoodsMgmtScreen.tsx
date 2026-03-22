import { BizTable } from '@slt/biz-ui';
import { basicGoodsBackstageList } from '@slt/services';
import { searchConfigs, tableColumns } from './columns';

/**
 * @description 商品管理
 * @author anye
 * @date 2024-11-05
 */
const GoodsMgmtScreen = () => {
  return (
    <BizTable
      table={{
        id: '1730794849',
        columns: tableColumns,
        rowKey: 'id',
        wrapperClassName: 'px-sm',
      }}
      requestConfig={{
        api: { url: basicGoodsBackstageList },
      }}
      search={{ searchColumns: searchConfigs }}
    />
  );
};

export default GoodsMgmtScreen;
