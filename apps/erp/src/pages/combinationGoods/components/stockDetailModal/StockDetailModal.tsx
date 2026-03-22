import {
  getCombineColumns,
  getCombineDetailColumns,
  getSearchColumns,
} from './columns';
import { BizTable } from '@slt/biz-ui';
import { Modal } from '@slt/base-ui';
import {
  basicGoodsCombinationDetailStock,
  basicGoodsCombinationStock,
  type BasicGoodsCombinationStockParams,
} from '@slt/services';

type ShowValues = {
  goodsName?: string;
  goodsNo?: string;
  goodsSkuNo?: string;
  goodsSkuName?: string;
};

type Props = {
  id: string;
  goodType: '组合商品' | '组合明细商品';
  modalTitle?: string;
  trigger: React.ReactNode;
  showValues: ShowValues;
};

export const StockDetailModal = (props: Props) => {
  const { modalTitle = '分仓明细', trigger, goodType, id, showValues } = props;
  const { goodsName, goodsNo, goodsSkuNo, goodsSkuName } = showValues;
  const api =
    goodType === '组合商品'
      ? basicGoodsCombinationStock
      : basicGoodsCombinationDetailStock;

  return (
    <Modal
      type="edit"
      size="xl"
      title={modalTitle}
      trigger={trigger}
      destroyOnClose
      fixedMaxHeight
      footer={false}
    >
      <BizTable
        requestConfig={{
          api: {
            url: api().url,
          },
          extraParams: {
            id,
          },
          beforeData: {
            beforeLabelInValueKeys: ['categoryId'],
            beforeSearchData: (
              params: BasicGoodsCombinationStockParams & {
                warehouseIdsList: string[];
              },
            ) => {
              const { warehouseIdsList = [] } = params;
              const warehouseIdsString = warehouseIdsList.join(',');
              return {
                ...params,
                warehouseIds: warehouseIdsString,
              };
            },
          },
          needHandleBatchQuery: false,
        }}
        table={{
          rowSelection: false,
          id: 'StockDetailModal',
          rowKey: 'id',
          columns:
            goodType === '组合商品'
              ? getCombineColumns({ goodsName, goodsNo })
              : getCombineDetailColumns({
                  goodsName,
                  goodsNo,
                  goodsSkuNo,
                  goodsSkuName,
                }),
          wrapperClassName: 'px-sm',
        }}
        showRowIndex
        search={{
          proportion: 3,
          searchColumns: getSearchColumns(),
        }}
      />
    </Modal>
  );
};
