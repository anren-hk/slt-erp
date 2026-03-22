import { GoodsPackageAutoRelationModal } from '@/components/biz';
import { msgInfo, msgSuccess } from '@slt/base-ui';
import {
  basicResourceAssociateAutoParseGoodsToRes,
  basicResourceAssociateGoodsToResConfirm,
  type RelatedParsingConfirmParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { BizTableRef } from '@slt/biz-ui';
import { GoodsCombineType, ResourceAssociateEnum } from '@slt/utils';

interface Props {
  trigger?: React.ReactNode;
  tableRef: React.RefObject<BizTableRef<any>>;
  goodsType?: GoodsCombineType;
  rowKey?: string;
}

export const RelatedPackage = (props: Props) => {
  const {
    trigger,
    tableRef,
    rowKey = 'id',
    goodsType = GoodsCombineType.普通,
  } = props;

  const onBeforeTrigger = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    return selectedRows.map((item) => item?.[rowKey]);
  };

  const { mutate: confirmRelation } = useMutation(
    basicResourceAssociateGoodsToResConfirm,
  );

  const handleOk = async (data: RelatedParsingConfirmParams[]) => {
    const { success } = await confirmRelation(data);

    if (success) {
      tableRef.current?.reload();
      msgSuccess('素材包关联成功');
    }

    return success;
  };

  return (
    <GoodsPackageAutoRelationModal
      type={ResourceAssociateEnum.商品}
      title="批量关联素材包"
      trigger={trigger}
      goodsType={goodsType}
      autoAssociate={basicResourceAssociateAutoParseGoodsToRes}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
    />
  );
};
