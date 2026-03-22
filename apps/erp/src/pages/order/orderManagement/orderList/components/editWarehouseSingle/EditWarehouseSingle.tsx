import { useCallback, useMemo, useState } from 'react';
import clsx from 'clsx';
import {
  EditOutlined,
  Flex,
  GoodsImage,
  Input,
  Modal,
  msgWarn,
  Radio,
  Spin,
  Table,
  Typography,
  type RadioChangeEvent,
  type TableColumnType,
} from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  omsOrderModifyWarehouse,
  omsSaleOrderListDetail,
  omsSaleOrderWarehouseStock,
  type SaleOrderGoodsDetailDTO,
  type SaleOrderWarehouseStockDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';

enum StockFlag {
  '全部有货' = 1,
  '部分有货' = 2,
  '全部缺货' = 3,
}

const StockColor = {
  1: 'text-success',
  2: 'text-warning',
  3: 'text-error',
};

type Props = {
  warehouseName?: string;
  orderId: string;
};

/**列表单个修改仓库 */
export const EditWarehouseSingle = (props: Props) => {
  const { warehouseName, orderId } = props;
  const [visible, setVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [warehouseId, setWarehouseId] = useState<string | undefined>();
  const [warehouseList, setWarehouseList] = useState<
    SaleOrderWarehouseStockDTO[]
  >([]);
  const [dataSource, setDataSource] = useState<SaleOrderGoodsDetailDTO[]>([]);

  const { mutate: changeWarehouse, isMutating: isSaveLoading } = useMutation(
    omsOrderModifyWarehouse,
  );

  const { mutate: queryWarehouseList, isMutating: isLoading } = useMutation(
    omsSaleOrderWarehouseStock,
  );

  const { mutate: querySaleOrderListDetail, isMutating: isListLoading } =
    useMutation(omsSaleOrderListDetail);

  const { onReload } = useOrderContext();

  const getSaleOrderListDetail = useCallback(
    async (warehouseId: string) => {
      const params = {
        saleOrderId: orderId,
        warehouseId,
        removeDuplicateDetail: 1,
      };
      const res = await querySaleOrderListDetail(params);
      if (res.success && res.data) {
        setDataSource(res.data);
      }
    },
    [orderId, querySaleOrderListDetail],
  );

  const getWarehouseList = useCallback(async () => {
    const res = await queryWarehouseList(orderId);
    if (res.success && res.data) {
      setWarehouseList(res.data);
      const result = res.data.find(
        (item) => StockFlag['全部有货'] === (item.warehouseLack as StockFlag),
      );
      const defaultSelectWarehouseId =
        result?.warehouseId || res.data[0]?.warehouseId;
      setWarehouseId(defaultSelectWarehouseId);
      void getSaleOrderListDetail(defaultSelectWarehouseId);
    }
  }, [getSaleOrderListDetail, orderId, queryWarehouseList]);

  const onSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      !value && void getWarehouseList();
    },
    [getWarehouseList],
  );

  const onRadioChange = useCallback(
    (e: RadioChangeEvent) => {
      const warehouseId = e.target.value as string;
      setWarehouseId(warehouseId);
      void getSaleOrderListDetail(warehouseId);
    },
    [getSaleOrderListDetail],
  );

  const showModal = useCallback(() => {
    setVisible(true);
    void getWarehouseList();
  }, [getWarehouseList]);

  const handleCancel = useCallback(() => {
    setVisible(false);
    setSearchValue('');
    setWarehouseId(undefined);
    setWarehouseList([]);
    setDataSource([]);
  }, []);

  const handleReload = useCallback(() => {
    handleCancel();
    onReload();
  }, [handleCancel, onReload]);

  const handleOk = useCallback(async () => {
    if (warehouseId && orderId) {
      const params = {
        saleOrderIdList: [orderId],
        modifyType: 2,
        orderRangeType: 1,
        warehouseId,
      };
      const res = await changeWarehouse(params);
      if (res.success) {
        batchOperationConfirm({
          response: res,
          tableId: '1755759951',
          optName: '操作结果',
          reload: handleReload,
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: '40%',
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: '50%',
            },
          ],
        });
      }
    } else {
      msgWarn('请先选择仓库');
    }
  }, [changeWarehouse, handleReload, orderId, warehouseId]);

  const columns = useMemo((): TableColumnType<CommonRecord>[] => {
    return [
      {
        key: 'rowIndex',
        dataIndex: 'rowIndex',
        title: '序号',
        width: 'rowIndex',
        render: (_, record, idx) => idx + 1,
      },
      {
        key: 'saleInventoryNum',
        dataIndex: 'saleInventoryNum',
        title: '可销库存',
        width: 'number',
      },
      {
        key: 'stockDeliveryNum',
        dataIndex: 'stockDeliveryNum',
        title: '可发货库存',
        width: 'number',
      },
      {
        key: 'inventoryStatus',
        dataIndex: 'inventoryStatus',
        title: '库存状态',
        width: 'rowIndex',
        render: (_, record) => {
          const { saleInventoryNum = 0 } = record;
          const hasSaleInventory = saleInventoryNum > 0;
          return (
            <Flex className={hasSaleInventory ? 'text-success' : 'text-error'}>
              {hasSaleInventory ? '有货' : '缺货'}
            </Flex>
          );
        },
      },
      {
        key: 'goodsName',
        dataIndex: 'goodsName',
        title: '商品名称',
        width: 'remark',
      },
      {
        key: 'goodsPic',
        dataIndex: 'goodsPic',
        title: '图片',
        width: 'rowIndex',
        render: (val: string) => {
          return val ? <GoodsImage src={val} size="small" /> : null;
        },
      },
      {
        key: 'goodsCode',
        dataIndex: 'goodsCode',
        title: '商品编码',
        width: 'remark',
      },
      {
        key: 'skuCode',
        dataIndex: 'skuCode',
        title: '规格编码',
        width: 'remark',
      },
      {
        key: 'skuName',
        dataIndex: 'skuName',
        title: '规格',
        width: 'remark',
      },
    ];
  }, []);

  const filteredWarehouseList = useMemo(() => {
    return warehouseList?.filter((item) =>
      item?.warehouseName.toLowerCase().includes(searchValue.toLowerCase()),
    );
  }, [searchValue, warehouseList]);

  return (
    <>
      <Flex className="w-full">
        <Typography.Text ellipsis>{warehouseName || '-'}</Typography.Text>
        <Typography.Text
          authId="2073"
          className="ml-xxs cursor-pointer text-primary"
          onClick={showModal}
        >
          <EditOutlined />
        </Typography.Text>
      </Flex>
      <Modal
        type="edit"
        size="xl"
        title="修改仓库"
        open={visible}
        confirmLoading={isSaveLoading}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Flex>
          <Flex vertical className="mr-xs w-[260px] border-r pr-xs">
            <Input.Search
              placeholder="搜索仓库"
              className="mb-xs"
              onSearch={onSearch}
            />
            <Spin spinning={isLoading} className="h-ful w-full">
              <Radio.Group
                onChange={onRadioChange}
                value={warehouseId}
                className="max-h-[300px] overflow-y-auto"
              >
                {filteredWarehouseList?.length > 0
                  ? filteredWarehouseList?.map((item) => {
                      return (
                        <Radio value={item.warehouseId} key={item.warehouseId}>
                          <Flex>
                            <span
                              className="w-[150px] truncate"
                              title={item.warehouseName}
                            >
                              {item.warehouseName}
                            </span>
                            <span
                              className={clsx(
                                'whitespace-nowrap',
                                StockColor[
                                  item.warehouseLack as keyof typeof StockColor
                                ],
                              )}
                            >
                              {StockFlag[item.warehouseLack]}
                            </span>
                          </Flex>
                        </Radio>
                      );
                    })
                  : null}
              </Radio.Group>
            </Spin>
          </Flex>
          <Flex className="w-[660px]">
            <Table
              id="1755569641"
              rowKey="id"
              columns={columns}
              dataSource={dataSource}
              loading={isListLoading}
              scroll={{ y: 350 }}
              pagination={false}
            />
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
