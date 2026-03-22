import {
  EditableTable,
  PlusOutlined,
  Typography,
  type RcTableReference,
} from '@slt/base-ui';
import type { BasicGoodsPageSkuDTO } from '@slt/services';
import { EnableGoodsEnum } from '@slt/utils';
import { debounce } from 'lodash-es';
import { type LegacyRef } from 'react';
import { goodDetailTableColumns } from './utils/constants';
import type { GoodDetailProps } from './types';
import dayjs from 'dayjs';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';

/** 商品明细 */
export const GoodDetail = (props: GoodDetailProps) => {
  const { value, onChange, goodsDetailRef, type } = props;

  const onRowDataChange = debounce((_, list?: BasicGoodsPageSkuDTO[]) => {
    list?.[0] && onChange?.(list[0]);
  }, 200);

  return (
    <>
      {type !== 3 ? (
        <AddGoodsSkuModal
          title="商品选择"
          tableId="1745737844931"
          selectionType="radio"
          distributionTypes={[GoodsSkuDistributionType.商品]}
          extraParams={{
            enable: EnableGoodsEnum.启用,
          }}
          needSubGoodsList
          trigger={(onClick) => {
            return (
              <Typography.Link onClick={onClick}>
                <PlusOutlined className="px-xxs" />
                添加商品
              </Typography.Link>
            );
          }}
          onOk={(selectData) => {
            const goodDetailInfo = { ...selectData[0] };
            goodDetailInfo.goodsSpuNo = goodDetailInfo.goodsNo;
            goodDetailInfo.goodsSpuId = goodDetailInfo.goodsId;
            goodDetailInfo.goodsSkuId = goodDetailInfo.id;
            goodDetailInfo.pricing = goodDetailInfo.price;
            goodDetailInfo?.publicationTime &&
              (goodDetailInfo.publicationTime = dayjs(
                goodDetailInfo.publicationTime,
              ));

            onChange?.(goodDetailInfo as BasicGoodsPageSkuDTO);
          }}
        />
      ) : null}
      <EditableTable
        id="1745387554443"
        rowKey="id"
        ref={goodsDetailRef as unknown as LegacyRef<RcTableReference>}
        resizableHeader
        pagination={false}
        columns={goodDetailTableColumns}
        dataSource={value ? [value] : []}
        handleSave={onRowDataChange}
        showPopoverFormItem
      />
    </>
  );
};
