import { GoodsGiftTag, GoodsGroupTag } from '@/components/base';
import {
  Alert,
  Flex,
  GoodsImage,
  Modal,
  Table,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsCombinationDetailId,
  omsSaleOrderBomDetail,
} from '@slt/services';
import { calculateCombinationGoodsPrice } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useState } from 'react';

type Props = {
  id?: string;
  /** 根据组合品价格，分摊计算子品价格 */
  price?: string;
  trigger?: React.ReactNode;
  columns?: TableColumnType<CommonRecord>[];
  /**是否查询订单记录的组合商品明细 */
  isOrderCombinedGoodsDetail?: boolean;
  /**订单id */
  saleOrderId?: string;
};

export const CombinedGoodsModal = (props: Props) => {
  const {
    id,
    price,
    trigger = (
      <span>
        <GoodsGroupTag className="cursor-pointer" />
      </span>
    ),
    columns: propColumns,
    saleOrderId,
    isOrderCombinedGoodsDetail = false,
  } = props;
  const [tableData, setTableData] = useState<CommonRecord[]>([]);

  const { mutate: queryGoodsCombinationDetailId, isMutating: loading } =
    useMutation(basicGoodsCombinationDetailId);

  const { mutate: queryOrderGoodsCombinationDetailId, isMutating: isLoading } =
    useMutation(omsSaleOrderBomDetail);

  /**查询订单记录的组合商品明细 */
  const getOrderCombineGoodsDetail = useCallback(async () => {
    if (saleOrderId && id) {
      const res = await queryOrderGoodsCombinationDetailId({
        saleOrderId,
        goodsId: id,
      });
      if (res.success) {
        setTableData(res.data ?? []);
      }
    }
  }, [id, queryOrderGoodsCombinationDetailId, saleOrderId]);

  /**查询组合商品明细 */
  const getCombineGoodsDetail = useCallback(async () => {
    if (!id) {
      return;
    }

    const res = await queryGoodsCombinationDetailId({ id });
    if (res.success) {
      if (!isNil(price)) {
        // 如果传入了price，则分摊计算
        setTableData(calculateCombinationGoodsPrice(res.data ?? [], price));
      } else {
        setTableData(res.data ?? []);
      }
    }
  }, [id, price, queryGoodsCombinationDetailId]);

  const handleInit = useCallback(async () => {
    if (isOrderCombinedGoodsDetail) {
      await getOrderCombineGoodsDetail();
    } else {
      await getCombineGoodsDetail();
    }
    return true;
  }, [
    getCombineGoodsDetail,
    getOrderCombineGoodsDetail,
    isOrderCombinedGoodsDetail,
  ]);

  const defaultColumns: TableColumnType<CommonRecord>[] = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 60,
      render: (text: any, record: any, index: number) => {
        return index + 1;
      },
    },
    {
      title: '图片',
      dataIndex: 'specPicUrl',
      key: 'specPicUrl',
      width: 60,
      render: (url: string) => {
        if (url) {
          return <GoodsImage size="small" key={url} src={url} />;
        }
      },
    },
    {
      title: '规格编码',
      dataIndex: 'goodsSkuNo',
      key: 'goodsSkuNo',
    },
    {
      title: '商品名',
      dataIndex: 'goodsName',
      key: 'goodsName',
      width: 160,
      render: (text: string, record: CommonRecord) => {
        const { gift } = record;
        return (
          <Flex gap={4}>
            {gift ? <GoodsGiftTag /> : null}
            {text}
          </Flex>
        );
      },
    },
    ...(isOrderCombinedGoodsDetail
      ? [
          {
            title: '分摊比例',
            dataIndex: 'apportionmentRatio',
            key: 'apportionmentRatio',
            render: (text: string) => {
              return !isNil(text) ? `${text}%` : '-';
            },
          },
        ]
      : [
          {
            title: '规格',
            dataIndex: 'goodsSkuName',
            key: 'goodsSkuName',
          },
        ]),
    {
      title: '销售价',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
    },
    {
      title: '数量',
      dataIndex: 'goodsNum',
      key: 'goodsNum',
    },
  ];

  const tableColumns = propColumns || defaultColumns;

  return (
    <Modal
      type="view"
      title="组合详情"
      footer={false}
      size="l"
      onBeforeTrigger={handleInit}
      trigger={trigger}
    >
      {isOrderCombinedGoodsDetail ? (
        <Alert
          showIcon
          type="info"
          message="发货中和已发货订单的组合详情为订单审核时记录的组合商品明细信息"
          className="mb-xs"
        />
      ) : null}
      <Table
        id="combinedGoodsTable"
        columns={tableColumns}
        dataSource={tableData}
        pagination={false}
        loading={loading || isLoading}
      />
    </Modal>
  );
};
