import { useCallback, useMemo } from 'react';
import { Flex, TypographyV2 } from '@slt/base-ui';
import { useOrderLayoutInfo } from '@/store/system';
import { OrderGoodsDisplayStyleEnum } from '../../../constants';
import { GoodsInfoDetailPopover } from './components/goodsInfoDetailPopover/GoodsInfoDetailPopover';
import { GoodsInfoDetailModal } from './components/goodsInfoDetailModal/GoodsInfoDetailModal';
import { GoodsImageInfo } from './components/goodsImageInfo/GoodsImageInfo';
import type { SaleOrderGoodsDetailVO } from '@slt/services';

type Props = {
  saleOrderId: string;
  goodsList?: SaleOrderGoodsDetailVO[];
};

/**商品信息 */
export const GoodsInfoDetail = (props: Props) => {
  const { saleOrderId, goodsList } = props;
  const orderLayoutInfo = useOrderLayoutInfo();

  /**展示商品图片、商品图片+规格编码 */
  const renderGoodsPicAndSkuCode = useCallback(
    (item: SaleOrderGoodsDetailVO, showSkuCode = true) => {
      const {
        goodsPic,
        skuName,
        skuCode,
        goodsNum = 1,
        goodsName,
        goodsCode,
        supplierName,
      } = item;
      const goodsInfo = {
        goodsPic,
        goodsName,
        goodsCode,
        skuName,
        skuCode,
        supplierName,
      };
      return (
        <GoodsInfoDetailPopover goodsInfo={goodsInfo}>
          {showSkuCode ? (
            <Flex className="min-h-[30px]" align="center">
              <GoodsImageInfo imgUrl={goodsPic} goodsNum={goodsNum} />
              <TypographyV2.Text className="pl-xxs">
                {skuCode}
              </TypographyV2.Text>
            </Flex>
          ) : (
            <GoodsImageInfo imgUrl={goodsPic} goodsNum={goodsNum} />
          )}
        </GoodsInfoDetailPopover>
      );
    },
    [],
  );

  const renderContent = useCallback(() => {
    switch (orderLayoutInfo?.saleOrderGoodsDisplayType) {
      case OrderGoodsDisplayStyleEnum.SkuCode: {
        /**仅展示前5个 */
        const skuCodeList = goodsList
          ?.map((item) => {
            return item.skuCode ? `${item.skuCode} *${item.goodsNum}` : '';
          })
          ?.filter(Boolean)
          ?.slice(0, 5);
        return (
          <Flex gap={8} vertical style={{ width: 'calc(100% - 22px)' }}>
            {skuCodeList?.map((item, idx) => (
              <TypographyV2.Text key={idx} title={item}>
                {item}
              </TypographyV2.Text>
            ))}
          </Flex>
        );
      }
      case OrderGoodsDisplayStyleEnum.GoodsImg:
        return (
          <Flex
            gap={8}
            wrap="nowrap"
            align="center"
            className="min-h-[30px] overflow-x-hidden"
            style={{ width: 'calc(100% - 22px)' }}
          >
            {goodsList?.map((item, idx) => (
              <div key={idx}>{renderGoodsPicAndSkuCode(item, false)}</div>
            ))}
          </Flex>
        );
      case OrderGoodsDisplayStyleEnum.GoodsImgSkuCode: {
        /**仅展示前5个 */
        const newGoodsList = goodsList?.slice(0, 5);
        return (
          <Flex
            gap={8}
            vertical
            className="overflow-x-hidden"
            style={{ width: 'calc(100% - 22px)' }}
          >
            {newGoodsList?.map((item, idx) => (
              <div key={idx}>{renderGoodsPicAndSkuCode(item, true)}</div>
            ))}
          </Flex>
        );
      }
      default:
        break;
    }
  }, [
    goodsList,
    orderLayoutInfo?.saleOrderGoodsDisplayType,
    renderGoodsPicAndSkuCode,
  ]);

  /**所有商品总数 */
  const totalGoodsNum = useMemo(() => {
    return goodsList?.reduce((pre, next) => pre + (next.goodsNum ?? 0), 0) || 0;
  }, [goodsList]);

  return (
    <Flex justify="space-between" align="center" className="h-full w-full">
      {renderContent()}
      <GoodsInfoDetailModal
        saleOrderId={saleOrderId}
        goodsNum={totalGoodsNum}
      />
    </Flex>
  );
};
