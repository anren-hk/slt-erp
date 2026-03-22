import { GoodsInfo } from '@/pages/order/components/goodsInfo/GoodsInfo';
import { FileTextOutlined, Flex, Space } from '@slt/base-ui';
import type { SplitOrderDTO, SplitOrderSkuDetailDTO } from '../../types';

type SplitOrderListProps = {
  dataSource: SplitOrderDTO[];
};

export const SplitOrderList = (props: SplitOrderListProps) => {
  const { dataSource } = props;

  const renderItem = (goodsList: SplitOrderSkuDetailDTO[]) => {
    if (goodsList.length) {
      return goodsList.map((item, idx) => {
        return (
          <Flex key={idx} justify="space-between" align="end">
            <GoodsInfo
              imgUrl={item.goodsPic}
              goodsName={item.goodsName}
              goodsCode={item.goodsCode}
              skuName={item.skuName}
              skuCode={item.skuCode}
            />
            <div className="text-base">x{item.splitNum}</div>
          </Flex>
        );
      });
    }
  };

  return (
    <>
      {dataSource?.map((item, idx) => {
        const { numTotal, weightTotal, goodsList } = item;
        return (
          <Flex key={idx} className="border border-split" vertical>
            <Flex
              justify="space-between"
              className="border-bottom h-[34px] px-xs leading-[34px]"
            >
              <div>
                <FileTextOutlined className="mr-[2px]" />
                新订单{idx + 1}
              </div>
              <div>
                <Space size="large">
                  <div>
                    数量 <span className="text-primary">{numTotal}</span>
                  </div>
                  <div>
                    重量 <span className="text-primary">{weightTotal}kg</span>
                  </div>
                </Space>
              </div>
            </Flex>
            <Flex vertical gap={8} className="p-xs">
              {renderItem(goodsList)}
            </Flex>
          </Flex>
        );
      })}
    </>
  );
};
