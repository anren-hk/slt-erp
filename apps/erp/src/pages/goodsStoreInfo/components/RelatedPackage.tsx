import { GoodsPackageAutoRelationModal } from '@/components/biz';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import { msgInfo } from '@slt/base-ui';
import {
  basicResourceAssociateAutoParsePdsToRes,
  basicResourceAssociateDistributionToResConfirm,
  type RelatedParsingConfirmParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { ResourceAssociateEnum } from '@slt/utils';

interface Props {
  trigger?: React.ReactNode;
}

export const RelatedPackage = (props: Props) => {
  const { trigger } = props;

  const { tableRef } = useGoodsStoreInfoContext();

  const onBeforeTrigger = () => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgInfo('请先勾选数据');
      return false;
    }

    return selectedRows.map((item) => item.id);
  };

  const { mutate: confirmRelation } = useMutation(
    basicResourceAssociateDistributionToResConfirm,
  );

  const handleOk = async (data: RelatedParsingConfirmParams[]) => {
    const { success } = await confirmRelation(data);

    if (success) {
      tableRef.current?.reload();
    }

    return success;
  };

  return (
    <GoodsPackageAutoRelationModal
      type={ResourceAssociateEnum.平台铺货资料}
      title="批量关联素材包"
      trigger={trigger}
      autoAssociate={basicResourceAssociateAutoParsePdsToRes}
      onBeforeTrigger={onBeforeTrigger}
      onOk={handleOk}
    />
  );
};
