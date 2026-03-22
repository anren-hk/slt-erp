import { Flex, GoodsImage, Space } from '@slt/base-ui';

type GoodsInfoProps = {
  /**图片地址 */
  imgUrl?: string;
  /**商品名称 */
  goodsName?: string;
  /**商品编码 */
  goodsCode?: string;
  /**规格名称 */
  skuName?: string;
  /**规格编码 */
  skuCode?: string;
};

export const GoodsInfo = (props: GoodsInfoProps) => {
  const { imgUrl, goodsName, goodsCode, skuName, skuCode } = props;
  const skuInfo = `${skuName}${skuCode ? `（${skuCode}）` : ''}`;
  return (
    <Space>
      <GoodsImage src={imgUrl} />
      <Flex vertical>
        <div className="line-clamp-1" title={goodsName}>
          {goodsName}
        </div>
        <div className="line-clamp-1 text-description" title={goodsCode}>
          {goodsCode}
        </div>
        <Space className="line-clamp-1 text-description" title={skuInfo}>
          {skuInfo}
        </Space>
      </Flex>
    </Space>
  );
};
