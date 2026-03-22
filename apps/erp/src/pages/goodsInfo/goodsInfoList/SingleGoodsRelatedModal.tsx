import {
  Flex,
  Image,
  Modal,
  msgSuccess,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import { CancelRelatedPackage } from './CancelRelatedPackage';
import {
  materialFileIcon,
  ResourceAssociateEnum,
  GoodsCombineType,
} from '@slt/utils';
import { useCallback, useRef } from 'react';
import { SingleGoodsRelationModal } from '@/components/biz';
import { useMutation } from '@slt/net-query';
import {
  basicResourceAssociateGoodsToResConfirm,
  type RelatedParsingConfirmParams,
} from '@slt/services';
import type { BizTableRef } from '@slt/biz-ui';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

interface Props {
  basicInfo: {
    id: string;
    name: string;
    code: string;
  };
  packageInfo: {
    id: string;
    name: string;
  };
  trigger?: React.ReactNode;
  goodsType?: GoodsCombineType;
  tableRef: React.RefObject<BizTableRef<any>>;
}

/**
 * 单个商品/平台资料关联素材包
 */
export const SingleGoodsRelatedModal = (props: Props) => {
  const {
    trigger,
    basicInfo,
    packageInfo,
    tableRef,
    goodsType = GoodsCombineType.普通,
  } = props;
  const { id, name, code } = basicInfo;
  const { name: packageName, id: dirId } = packageInfo;
  const { openTab } = useOpenTab();
  const isCombineGoods = goodsType === GoodsCombineType.组合;
  const modalRef = useRef<ModalRef>(null);

  const { mutate: mutateConfirmPackage } = useMutation(
    basicResourceAssociateGoodsToResConfirm,
  );

  const handleConfirmPackage = useCallback(
    async (data: RelatedParsingConfirmParams[]) => {
      const { success } = await mutateConfirmPackage(data);

      if (success) {
        tableRef.current?.reload();
        msgSuccess('素材包关联成功');

        setTimeout(() => {
          modalRef.current?.onClose();
        });
        return true;
      }

      return false;
    },
    [mutateConfirmPackage, tableRef],
  );

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="关联的素材包"
      trigger={trigger}
      footer={false}
    >
      <Flex vertical gap={8}>
        <Typography.Text>
          {`${isCombineGoods ? '组合商品名称' : '商品名称'}`}：{name}
        </Typography.Text>
        <Typography.Text>
          {`${isCombineGoods ? '组合资料编码' : '资料编码'}`}：{code}
        </Typography.Text>
        <Flex align="center">
          <Typography.Text>已关联素材包：</Typography.Text>
          <Flex
            flex={1}
            align="center"
            gap={24}
            className="rounded-sm bg-fill-tertiary px-sm py-xs"
          >
            <Flex align="center" gap={8}>
              <Image
                src={materialFileIcon}
                width={24}
                height={24}
                preview={false}
              />
              <Typography.Text ellipsis>{packageName}</Typography.Text>
            </Flex>
            <Flex flex="none" gap={12}>
              <Typography.Link
                authId={{
                  authId: '2101',
                  authType: 'disabled',
                }}
                onClick={() => {
                  openTab(routerMap.materialPackAdmin.route, {
                    tabSearch: { dirId },
                  });
                }}
              >
                查看
              </Typography.Link>
              <SingleGoodsRelationModal
                type={ResourceAssociateEnum.商品}
                goodsType={goodsType}
                basicInfo={{
                  id: basicInfo.id,
                  name: basicInfo.name,
                  code: basicInfo.code,
                }}
                trigger={
                  <Typography.Link
                    authId={{
                      authId: '2101',
                      authType: 'disabled',
                    }}
                  >
                    更换素材包
                  </Typography.Link>
                }
                onOk={handleConfirmPackage}
              />
              <CancelRelatedPackage
                id={id}
                goodsType={goodsType}
                trigger={
                  <Typography.Link
                    authId={{
                      authId: '2101',
                      authType: 'disabled',
                    }}
                  >
                    取消关联
                  </Typography.Link>
                }
                tableRef={tableRef}
                onSuccess={() => {
                  modalRef.current?.onClose();
                }}
              />
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Modal>
  );
};
