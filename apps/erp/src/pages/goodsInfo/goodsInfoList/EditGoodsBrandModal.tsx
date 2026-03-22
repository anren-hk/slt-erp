import { msgSuccess, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsBatchUpdateBrand,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import {
  ActionTypeEnum,
  SelectBrandModal,
  type BizTableRef,
  type BrandInfoType,
  type SelectTagModalRef,
} from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useRef } from 'react';
import { SelectedDimension } from '../constants';

type Props = {
  type: SelectedDimension;
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
};

/** 修改商品品牌弹窗 */
export const EditGoodsBrandModal = (props: Props) => {
  const { type, tableRef } = props;
  const selectTagModalRef = useRef<SelectTagModalRef>(null);
  const { mutate: mutateBasicGoodsBatchUpdateBrand } = useMutation(
    basicGoodsBatchUpdateBrand,
  );

  const onOk = (infos: BrandInfoType[], operation?: ActionTypeEnum) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (selectedRows?.length) {
      const idKey = type === SelectedDimension['按规格'] ? 'goodsId' : 'id';
      const goodsIdList = selectedRows
        .map((item: CommonRecord) => item[idKey] as string)
        .filter((item) => item !== undefined);

      mutateBasicGoodsBatchUpdateBrand({
        goodsIdList,
        operateType: operation === ActionTypeEnum.设置 ? 1 : 2,
        brandId: infos[0].id,
      })
        .then((res) => {
          if (res.success) {
            msgSuccess('修改成功');
            tableRef.current?.reload();
          }
        })
        .catch(() => {
          return;
        });
    }
  };

  return (
    <SelectBrandModal
      ref={selectTagModalRef}
      title="修改商品品牌"
      type="radio"
      isRequired
      scene="batch"
      saveText="保存"
      btnText={<Typography.Text>修改商品品牌</Typography.Text>}
      addConfig={{
        maxLength: 30,
      }}
      tableRef={
        tableRef as unknown as React.RefObject<BizTableRef<CommonRecord>>
      }
      onOk={onOk}
    />
  );
};
