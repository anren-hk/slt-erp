import { useCallback, useMemo } from 'react';
import { Flex, GoodsImage, Popover, TypographyV2 } from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import styles from './styles.module.less';

type Props = {
  children: React.ReactNode;
  goodsInfo: {
    goodsPic?: string;
    /**商品名称 */
    goodsName?: string;
    /**商品编码 */
    goodsCode?: string;
    /**规格名称 */
    skuName?: string;
    /**规格编码 */
    skuCode?: string;
    /**供应商名称 */
    supplierName?: string;
  };
};

export const GoodsInfoDetailPopover = (props: Props) => {
  const { children, goodsInfo } = props;

  const renderItem = useCallback((title: string, value?: string) => {
    const newValue = getValidatedValue(value) as string;
    return (
      <Flex gap={8}>
        <div className="inline-block w-[50px] whitespace-nowrap text-right text-sm text-text">
          {title}
        </div>
        <TypographyV2.Paragraph
          ellipsis={{
            rows: 2,
          }}
          className="break-words text-sm text-text-secondary"
          wrapClassName="!w-auto max-w-[65px]"
          title={newValue}
        >
          {newValue}
        </TypographyV2.Paragraph>
      </Flex>
    );
  }, []);

  const content = useMemo(() => {
    return (
      <Flex vertical className="w-[122px]">
        <GoodsImage
          size={122}
          src={goodsInfo?.goodsPic}
          className="h-[122px] w-[122px]"
        />
        <Flex vertical className="mt-sm">
          {renderItem('商品名称', goodsInfo?.goodsName)}
          {renderItem('商品编码', goodsInfo?.goodsCode)}
          {renderItem('规格名称', goodsInfo?.skuName)}
          {renderItem('规格编码', goodsInfo?.skuCode)}
          {renderItem('供应商', goodsInfo?.supplierName)}
        </Flex>
      </Flex>
    );
  }, [
    goodsInfo?.goodsCode,
    goodsInfo?.goodsName,
    goodsInfo?.goodsPic,
    goodsInfo?.skuCode,
    goodsInfo?.skuName,
    goodsInfo?.supplierName,
    renderItem,
  ]);

  return (
    <Popover
      title={null}
      placement="leftTop"
      content={content}
      overlayClassName={styles.custom_popover}
      destroyTooltipOnHide
    >
      <>{children}</>
    </Popover>
  );
};
