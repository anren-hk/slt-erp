import { useState, useMemo } from 'react';
import { Flex, Modal, Typography } from '@slt/base-ui';

import { ParsingImageSort } from './ParsingImageSort';
import type { ParsingImage } from './type';
import { GoodsCombineType } from '@slt/utils';

interface Props {
  trigger?: React.ReactNode;
  /** 商品信息 */
  goodsInfo: {
    id: string;
    code: string;
    name: string;
  };
  /** 素材包信息 */
  packageInfo: {
    id: string;
    name: string;
  };
  /** 主图 */
  mainImage: ParsingImage[];
  /** 详情图 */
  detailImage: ParsingImage[];
  onOk: (data: {
    mainImage: ParsingImage[];
    detailImage: ParsingImage[];
  }) => void;
  goodsType?: GoodsCombineType;
}

/**
 * 资料包-查看图片解析结果
 */
export const ParsingResultModal = ({
  trigger,
  goodsInfo,
  packageInfo,
  mainImage: propsMainImage,
  detailImage: propsDetailImage,
  onOk,
  goodsType = GoodsCombineType.普通,
}: Props) => {
  const [mainImage, setMainImage] = useState<ParsingImage[]>(propsMainImage);
  const [detailImage, setDetailImage] =
    useState<ParsingImage[]>(propsDetailImage);
  const goodsNameText = useMemo(() => {
    return goodsType === GoodsCombineType.组合 ? '组合商品' : '商品';
  }, [goodsType]);

  const handleBeforeTrigger = () => {
    setMainImage(propsMainImage);
    setDetailImage(propsDetailImage);

    return true;
  };

  const handleOk = (cb: () => void) => {
    onOk({
      mainImage,
      detailImage,
    });
    cb();
  };

  return (
    <Modal
      type="edit"
      title="查看图片解析结果"
      size="l"
      trigger={trigger ?? <Typography.Link>查看解析结果</Typography.Link>}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={16} className="overflow-y-auto">
        <Flex>
          <Flex gap={8} flex={1}>
            <Typography.Text>{goodsNameText}</Typography.Text>
            <Typography.Text type="secondary">
              {goodsInfo.name}/{goodsInfo.code}
            </Typography.Text>
          </Flex>
          <Flex gap={8} flex={1}>
            <Typography.Text>关联素材包</Typography.Text>
            <Typography.Text type="secondary">
              {packageInfo.name}
            </Typography.Text>
          </Flex>
        </Flex>
        <Typography.Text type="secondary">
          已解析图片如下，可以从素材包中添加未解析成功的图片，支持拖动图片排序
        </Typography.Text>
        <Flex flex={1} vertical gap={8} className="h-0">
          <Flex vertical>
            <Typography.Text>主图：</Typography.Text>
            <Flex flex={1} className="overflow-hidden py-xs">
              <ParsingImageSort
                type="mainImage"
                maxCount={20}
                relatedPackage={packageInfo}
                value={mainImage}
                onChange={setMainImage}
              />
            </Flex>
          </Flex>
          <Flex vertical>
            <Typography.Text>详情图：</Typography.Text>
            <Flex flex={1} className="overflow-hidden py-xs">
              <ParsingImageSort
                type="detailImage"
                maxCount={50}
                relatedPackage={packageInfo}
                value={detailImage}
                onChange={setDetailImage}
              />
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Modal>
  );
};
