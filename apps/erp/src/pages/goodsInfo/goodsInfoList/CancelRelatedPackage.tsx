import { Flex, Modal, msgInfo, msgSuccess, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { basicResourceAssociateCancelResource } from '@slt/services';
import { ResourceAssociateEnum } from '@slt/utils';
import type { BizTableRef } from '@slt/biz-ui';
import { cloneElement } from 'react';
import { GoodsCombineType } from '@slt/utils';

interface Props {
  goodsType?: GoodsCombineType;
  id?: string;
  trigger: JSX.Element;
  tableRef: React.RefObject<BizTableRef<any>>;
  onSuccess?: () => void;
  rowKey?: string;
}

export const CancelRelatedPackage = (props: Props) => {
  const {
    trigger,
    id,
    tableRef,
    onSuccess,
    rowKey = 'id',
    goodsType = GoodsCombineType.普通,
  } = props;
  const isCombineGoods = goodsType === GoodsCombineType.组合;
  const { mutate: cancelRelatedPackage } = useMutation(
    basicResourceAssociateCancelResource,
  );

  const handleClick = () => {
    if (!id) {
      const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
      if (!selectedRows?.length) {
        msgInfo('请先勾选数据');
        return false;
      }

      const selectedRowKeys = rowKey
        ? selectedRows.map((item) => item?.[rowKey])
        : tableRef.current?.getSelectedRows().selectedRowKeys;
      if (!selectedRowKeys?.length) {
        msgInfo('请先勾选数据');

        return;
      }
    }

    Modal.confirm({
      icon: null,
      title: '温馨提示',
      content: (
        <Flex vertical>
          <Typography.Text>确认取消关联该素材包吗？</Typography.Text>
          <Typography.Text type="secondary">
            {` 取消关联后，不会影响该${isCombineGoods ? '组合' : ''}商品已经上传的主图、详情图、版权图等图片信息。`}
          </Typography.Text>
        </Flex>
      ),
      onOk: async () => {
        const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
        const selectedRowKeys: string[] =
          selectedRows
            ?.map((el) => el?.[rowKey])
            .filter((key): key is string => typeof key === 'string') ?? [];

        const { success } = await cancelRelatedPackage({
          ids: id ? id : selectedRowKeys?.join(','),
          source: ResourceAssociateEnum.商品,
        });

        if (success) {
          tableRef.current?.reload();
          onSuccess?.();
          msgSuccess('素材包取消关联成功');

          return Promise.resolve(success);
        }

        return Promise.reject(new Error(`${success}`));
      },
    });
  };

  return cloneElement(trigger, {
    ...trigger.props,
    onClick: (e: any) => {
      trigger.props?.onClick?.(e);
      handleClick();
    },
  });
};
