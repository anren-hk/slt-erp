import { Flex, Modal, msgInfo, msgSuccess, Typography } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import { basicResourceAssociateCancelResource } from '@slt/services';
import { cloneElement } from 'react';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import { ResourceAssociateEnum } from '@slt/utils';

interface Props {
  id?: string;
  trigger: JSX.Element;
  onSuccess?: () => void;
}

export const CancelRelatedPackage = (props: Props) => {
  const { trigger, id, onSuccess } = props;

  const { tableRef } = useGoodsStoreInfoContext();

  const { mutate: cancelRelatedPackage } = useMutation(
    basicResourceAssociateCancelResource,
  );

  const handleClick = () => {
    if (!id) {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;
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
            取消关联后，不会影响该商品已经上传的主图、详情图、版权图等图片信息。
          </Typography.Text>
        </Flex>
      ),
      onOk: async () => {
        const selectedRowKeys: string[] =
          tableRef.current?.getSelectedRows().selectedRowKeys || [];

        const { success } = await cancelRelatedPackage({
          ids: id ? id : selectedRowKeys?.join(','),
          source: ResourceAssociateEnum.平台铺货资料,
        });

        if (success) {
          tableRef.current?.reload();
          onSuccess?.();
          msgSuccess('素材包取消关联成功');

          return Promise.resolve(success);
        }

        return Promise.reject(success);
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
