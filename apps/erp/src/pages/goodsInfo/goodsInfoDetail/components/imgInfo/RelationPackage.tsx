import {
  SingleGoodsRelationModal,
  type RelatedResource,
} from '@/components/biz';
import { Flex, Form, Image, Modal, msgSuccess, Typography } from '@slt/base-ui';
import {
  echoUploadImg,
  materialFileIcon,
  ResourceAssociateEnum,
  GoodsCombineType,
} from '@slt/utils';
import { useMemo } from 'react';

interface Props {
  value?: { id: string; name: string };
  onChange?: (value?: { id: string; name: string }) => void;

  disabled?: boolean;

  authId?: string;
  goodsType?: GoodsCombineType;
}

export const RelationPackage = (props: Props) => {
  const {
    value,
    onChange,
    disabled = false,
    authId = '2101',
    goodsType = GoodsCombineType.普通,
  } = props;

  const form = Form.useFormInstance();
  const goodsNo = Form.useWatch(['goodsNo'], form);
  const goodsName = Form.useWatch(['goodsName'], form);
  const goodsLabelText = useMemo(() => {
    return goodsType === GoodsCombineType.组合 ? '组合商品' : '商品';
  }, [goodsType]);

  const handleConfirmPackage = async (data: RelatedResource[]) => {
    if (data[0]) {
      onChange?.({
        id: data[0].resourceId,
        name: data[0].resourceName,
      });

      if (data[0].cover) {
        if (data[0].mainPicList.length) {
          form.setFieldValue(
            'mainPicUrlList',
            data[0].mainPicList.map((item) => echoUploadImg(item.url)),
          );
        }

        if (data[0].detailPicList.length) {
          form.setFieldValue(
            'detailPicInfoList',
            data[0].detailPicList.map((item) => echoUploadImg(item.url)),
          );
        }
      }

      msgSuccess('素材包关联成功');
    }

    return true;
  };

  const handleClick = () => {
    Modal.confirm({
      icon: null,
      title: '温馨提示',
      content: (
        <Flex vertical>
          <Typography.Text>确认取消关联该素材包吗？</Typography.Text>
          <Typography.Text type="secondary">
            取消关联后，不会影响该{goodsLabelText}关联的素材包。{goodsLabelText}
            已经上传的主图、详情图、版权图等图片信息。
          </Typography.Text>
        </Flex>
      ),
      onOk: async () => {
        onChange?.(undefined);
        msgSuccess('素材包取消关联成功');
      },
    });
  };

  return (
    <Flex
      flex={1}
      align="center"
      gap={24}
      className="rounded-sm bg-fill-tertiary px-sm py-xs"
    >
      {value?.id ? (
        <>
          <Flex align="center" gap={8}>
            <Image
              src={materialFileIcon}
              width={24}
              height={24}
              preview={false}
            />
            <Typography.Text ellipsis>{value?.name}</Typography.Text>
          </Flex>
          <Flex flex="none" gap={12}>
            <SingleGoodsRelationModal
              type={ResourceAssociateEnum.平台铺货资料}
              basicInfo={{
                id: '',
                code: goodsNo,
                name: goodsName,
              }}
              goodsType={goodsType}
              trigger={
                <Typography.Link
                  authId={{
                    authId: authId,
                    authType: 'disabled',
                  }}
                >
                  更换素材包
                </Typography.Link>
              }
              onOk={handleConfirmPackage}
            />
            <Typography.Link
              authId={{
                authId: authId,
                authType: 'disabled',
              }}
              onClick={handleClick}
            >
              取消关联
            </Typography.Link>
          </Flex>
        </>
      ) : (
        <Flex>
          <Typography.Text>未关联，</Typography.Text>
          <SingleGoodsRelationModal
            type={ResourceAssociateEnum.平台铺货资料}
            basicInfo={{
              id: '',
              code: goodsNo,
              name: goodsName,
            }}
            goodsType={goodsType}
            trigger={
              <Typography.Link
                authId={{
                  authId: authId,
                  authType: 'disabled',
                }}
                disabled={disabled}
              >
                去关联
              </Typography.Link>
            }
            onOk={handleConfirmPackage}
          />
        </Flex>
      )}
    </Flex>
  );
};
