import {
  Condition,
  Empty,
  Flex,
  Image,
  Spin,
  Table,
  Typography,
} from '@slt/base-ui';
import { isEmpty } from 'lodash-es';
import { useMemo } from 'react';
import { getColumns } from './columns';
import type {
  SaleOrderInspectMatchOrderDTO,
  SaleOrderInspectMatchOrderSkuListDTO,
} from '@slt/services';
import { OrderDetails } from '@/pages/orderDetails/OrderDetails';

type Props = {
  matchLoading: boolean;
  inspectOrderInfo?: SaleOrderInspectMatchOrderDTO;
  scanGoodsInfo?: SaleOrderInspectMatchOrderSkuListDTO;
};

export const ScanResult = (props: Props) => {
  const { matchLoading, inspectOrderInfo, scanGoodsInfo } = props;
  const {
    skuList = [],
    logisticsName = '',
    logisticsNo = '',
    extOriginalId = '',
    shopName = '',
    saleOrderNo = '',
    buyerWords = '无留言',
    sellerWords = '无备注',
    shopLogoUrl = '',
  } = inspectOrderInfo || {};

  const columns = useMemo(() => getColumns(), []);

  return (
    <Flex vertical className="flex-1 bg-white p-sm">
      <Typography.Title level={4} className="!mb-xxs">
        扫描结果
      </Typography.Title>

      <Condition visible={!(matchLoading || inspectOrderInfo)}>
        <Flex justify="center" align="center" flex={1}>
          <Empty />
        </Flex>
      </Condition>
      <Condition visible={!!inspectOrderInfo}>
        <Spin wrapperClassName="flex-1" spinning={matchLoading}>
          <Flex vertical flex={1} className="h-full pt-sm" gap={16}>
            <Flex
              className="bg-fill-quaternary p-sm leading-[20px]"
              justify="space-between"
              align="center"
            >
              <Flex gap={8}>
                订单号
                <OrderDetails
                  copyable
                  saleOrderId={saleOrderNo}
                  text={saleOrderNo}
                />
              </Flex>
              <Flex gap={8}>
                线上交易单号
                <Typography.Text type="secondary">
                  {extOriginalId}
                </Typography.Text>
              </Flex>
              <Flex gap={8}>
                店铺
                <Flex gap={8} align="center">
                  {shopLogoUrl ? (
                    <img src={shopLogoUrl} className="h-[16px] w-[16px]" />
                  ) : null}
                  <Typography.Text type="secondary">{shopName}</Typography.Text>
                </Flex>
              </Flex>
              <Flex gap={8}>
                物流单号
                <Typography.Text type="secondary">
                  {logisticsName}（{logisticsNo}）
                </Typography.Text>
              </Flex>
            </Flex>
            <Flex gap={12}>
              <Flex gap={4} flex={1}>
                <Typography.Text className="!mb-0 py-sm">
                  买家留言
                </Typography.Text>
                <span className="flex-1 bg-error-bg p-sm">
                  <Typography.Paragraph
                    className="!mb-0"
                    ellipsis={{ rows: 2, tooltip: buyerWords }}
                  >
                    {buyerWords}
                  </Typography.Paragraph>
                </span>
              </Flex>
              <Flex gap={4} flex={1}>
                <Typography.Text className="!mb-0 py-sm">
                  卖家备注
                </Typography.Text>
                <span className="flex-1 bg-error-bg p-sm">
                  <Typography.Paragraph
                    className="!mb-0"
                    ellipsis={{ rows: 2, tooltip: sellerWords }}
                  >
                    {sellerWords}
                  </Typography.Paragraph>
                </span>
              </Flex>
            </Flex>
            <Flex gap={12} flex={1}>
              <Flex
                vertical
                justify="space-between"
                className="h-full w-[336px] bg-fill-quaternary px-lg py-sm"
              >
                <Condition visible={isEmpty(scanGoodsInfo)}>
                  <Flex
                    justify="center"
                    align="center"
                    className="h-[288px] w-[288px]"
                  >
                    <Empty description="请扫描商品" />
                  </Flex>
                </Condition>
                <Condition visible={!isEmpty(scanGoodsInfo)}>
                  <Flex vertical gap={10} align="flex-start">
                    <Image
                      preview={false}
                      className="rounded-[14px] border border-solid border-fill"
                      src={scanGoodsInfo?.skuImgUlr}
                      width={288}
                      height={288}
                    />
                    <Flex vertical gap={4}>
                      <Flex gap={8}>
                        <Typography.Text className="w-[48px] text-right">
                          商品编码
                        </Typography.Text>
                        <Typography.Text type="secondary" className="flex-1">
                          {scanGoodsInfo?.spuNo}
                        </Typography.Text>
                      </Flex>
                      <Flex gap={8}>
                        <Typography.Text className="w-[48px] text-right">
                          规格
                        </Typography.Text>
                        <Typography.Text type="secondary" className="flex-1">
                          {scanGoodsInfo?.skuName}
                        </Typography.Text>
                      </Flex>
                    </Flex>
                  </Flex>
                </Condition>
              </Flex>
              <Flex flex={1}>
                <Table
                  id="1742890857"
                  rowKey="skuId"
                  pagination={false}
                  columns={columns}
                  dataSource={skuList}
                />
              </Flex>
            </Flex>
          </Flex>
        </Spin>
      </Condition>
    </Flex>
  );
};
