import { Flex, GoodsImage } from '@slt/base-ui';

type Props = {
  imgUrl?: string;
  goodsNum: number;
};

export const GoodsImageInfo = (props: Props) => {
  const { imgUrl, goodsNum = 1 } = props;
  return (
    <Flex className="relative">
      <GoodsImage src={imgUrl} preview={false} size={24} />
      <div className="absolute right-[-5px] top-[-4px] h-[12px] w-[12px] rounded-full border border-success-border bg-success-bg text-center text-[10px] leading-[10px] text-success">
        {goodsNum}
      </div>
    </Flex>
  );
};
