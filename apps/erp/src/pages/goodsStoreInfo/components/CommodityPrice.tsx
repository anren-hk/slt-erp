import { useState, type RefObject } from 'react';
import { SetCommodityPriceModal } from '@/components/biz';
import { Button, Typography, msgInfo, msgWarn } from '@slt/base-ui';
import type { GoodsStoreInfoType } from '../type';
import { DistributionTypeEnum } from '@slt/utils';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';

interface Props {
  authId: string;
  type: GoodsStoreInfoType;
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  goodsIdFiledName?: string;
}

export const CommodityPrice = (props: Props) => {
  const { authId, type, tableRef, goodsIdFiledName = 'goodsId' } = props;

  const [open, setOpen] = useState(false);
  const [ids, setIds] = useState<string[]>([]);

  const handleOpen = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    const ownerSelectedRows = selectedRows.filter(
      (item) => item.distributionType !== DistributionTypeEnum.Distribution,
    );

    if (!ownerSelectedRows.length) {
      msgWarn('所选商品均为【分销商品】，不支持设置控价');
      return false;
    }

    if (
      selectedRows.some(
        (item) => item.distributionType === DistributionTypeEnum.Distribution,
      )
    ) {
      msgInfo('所选商品存在【分销商品】不支持设置控价，系统已自动过滤');
    }

    setIds(ownerSelectedRows.map((item) => item[goodsIdFiledName]));
    setOpen(true);
  };

  return (
    <>
      {type === 'material' ? (
        <Typography.Text authId={authId} onClick={handleOpen}>
          分销控价
        </Typography.Text>
      ) : (
        <Button authId={authId} onClick={handleOpen}>
          分销控价
        </Button>
      )}
      <SetCommodityPriceModal
        open={open}
        isAdd
        distributionSpuIds={ids}
        onClose={() => setOpen(false)}
        reloadTable={() => tableRef.current?.reload()}
      />
    </>
  );
};
