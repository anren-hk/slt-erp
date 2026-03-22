import type { TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  GoodsImage,
  TableOperationGroup,
  Typography,
} from '@slt/base-ui';
import { type QueryFormListItem } from '@slt/biz-ui';
import { EnableGoodsEnum } from '@slt/utils';
import type {
  BasicGoodsPageSkuDTO,
  SaleOrderNotMatchGoodsBindParams,
  SaleOrderNotMatchGoodsGenerateParams,
  SaleOrderNotMatchGoodsPageDTO,
} from '@slt/services';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';

export const getColumns = (props: {
  handleBindGoods: (obj: SaleOrderNotMatchGoodsBindParams) => Promise<void>;
  handleCreateLocalGoods: (obj: SaleOrderNotMatchGoodsGenerateParams) => void;
}): TableColumnType<SaleOrderNotMatchGoodsPageDTO>[] => {
  const { handleBindGoods, handleCreateLocalGoods } = props;
  return [
    {
      width: 'action',
      title: '店铺',
      dataIndex: 'shopName',
      key: 'shopName',
    },
    {
      width: ColumnWidth.Remark,
      title: '规格图',
      dataIndex: 'goodsPic',
      key: 'goodsPic',
      render: (val: string) => {
        return val ? <GoodsImage src={val} size="small" /> : null;
      },
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品名称',
      dataIndex: 'platformGoodsName',
      key: 'platformGoodsName',
    },
    {
      width: ColumnWidth.Remark,
      title: '订单数量',
      dataIndex: 'orderCount',
      key: 'orderCount',
      sort: true,
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品ID',
      dataIndex: 'platformGoodsId',
      key: 'platformGoodsId',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品编码',
      dataIndex: 'platformGoodsCode',
      key: 'platformGoodsCode',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺商品规格',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
    },
    {
      width: ColumnWidth.Action,
      title: '店铺规格编码',
      dataIndex: 'platformSkuCode',
      key: 'platformSkuCode',
    },
    {
      fixed: 'right',
      width: ColumnWidth.Remark,
      title: '操作',
      key: 'operate',
      render: (_, record) => {
        const { shopId, platformSkuId, platformGoodsId } = record;
        return (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <AddGoodsSkuModal
                    title="商品选择"
                    tableId="1745215282"
                    selectionType="radio"
                    distributionTypes={[
                      GoodsSkuDistributionType.商品,
                      GoodsSkuDistributionType.组合,
                      GoodsSkuDistributionType.分销,
                    ]}
                    extraParams={{
                      enable: EnableGoodsEnum.启用,
                    }}
                    needSubGoodsList
                    trigger={(onClick) => {
                      return (
                        <Typography.Link onClick={onClick}>
                          绑定
                        </Typography.Link>
                      );
                    }}
                    onOk={(list: BasicGoodsPageSkuDTO[]) => {
                      const { id } = list[0] || {};
                      id &&
                        void handleBindGoods({
                          skuId: id,
                          shopId,
                          platformSkuId,
                          platformGoodsId,
                        });
                    }}
                  />
                ),
                key: '1',
                show: true,
                authId: '',
              },
              {
                label: (
                  <Typography.Link
                    onClick={() =>
                      handleCreateLocalGoods({
                        shopId,
                        platformSkuId,
                        platformGoodsId,
                      })
                    }
                  >
                    生成本地商品
                  </Typography.Link>
                ),
                key: '2',
                show: true,
                authId: '',
              },
            ]}
          />
        );
      },
    },
  ];
};

export const getSearchColumns = (): QueryFormListItem[] => {
  return [
    {
      type: 'input',
      formItemProps: {
        label: '店铺商品ID',
        name: 'platformGoodsId',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺商品编码',
        name: 'platformGoodsCode',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺规格ID',
        name: 'platformSkuId',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺规格编码',
        name: 'platformSkuCode',
      },
    },
    {
      type: 'input',
      formItemProps: {
        label: '店铺商品名称',
        name: 'platformGoodsName',
      },
    },
  ];
};
