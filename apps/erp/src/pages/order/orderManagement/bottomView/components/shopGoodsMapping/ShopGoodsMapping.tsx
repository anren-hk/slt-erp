import { useMemo } from 'react';
import { Badge, Button, Modal, Typography } from '@slt/base-ui';
import { BizTable } from '@slt/biz-ui';
import { omsSaleOrderNotMatchGoodsPage } from '@slt/services';
import { useShopGoodsMapping } from './useShopGoodsMapping';
import { getColumns, getSearchColumns } from './columns';

type Props = {
  showBtn?: boolean;
  /**店铺规格id-查询项默认值 */
  platformSkuId?: string;
  onReload?: (refreshMainTable?: boolean) => void;
};

/**店铺商品匹配 */
export const ShopGoodsMapping = (props: Props) => {
  const { showBtn = true, platformSkuId, onReload } = props;
  const {
    tableRef,
    visible,
    totalNum,
    onCancel,
    showModal,
    handleBindGoods,
    handleCreateLocalGoods,
  } = useShopGoodsMapping({ needRefresh: showBtn, onReload });

  const search = useMemo(() => {
    return {
      searchColumns: getSearchColumns(),
      proportion: 3,
      initialValues: { platformSkuId },
      style: {
        marginBottom: 0,
        padding: '0 4px',
      },
    };
  }, [platformSkuId]);

  const columns = useMemo(
    () =>
      getColumns({
        handleBindGoods,
        handleCreateLocalGoods,
      }),
    [handleBindGoods, handleCreateLocalGoods],
  );

  return (
    <>
      {showBtn ? (
        <Button
          onClick={showModal}
          authId="2201"
          className={totalNum > 0 ? 'mr-sm' : ''}
        >
          <Badge count={totalNum} offset={[15, -5]} overflowCount={99}>
            未对应商品
          </Badge>
        </Button>
      ) : (
        <Typography.Link onClick={showModal} authId="2201">
          绑定
        </Typography.Link>
      )}
      {visible ? (
        <Modal
          type="edit"
          size="xl"
          title="未对应商品"
          destroyOnClose
          fixedMaxHeight
          tableId="1745978667"
          open={visible}
          onCancel={onCancel}
          footer={false}
        >
          <BizTable
            requestConfig={{
              api: omsSaleOrderNotMatchGoodsPage(),
            }}
            search={search}
            table={{
              id: '1745978667',
              columns,
              tableRef,
              rowKey: 'id',
              rowSelection: false,
            }}
          />
        </Modal>
      ) : null}
    </>
  );
};
