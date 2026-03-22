import { useCallback } from 'react';
import { isNil } from 'lodash-es';
import { Button, EyeOutlined, Flex, Space, Typography } from '@slt/base-ui';
import type { ReceiverDetailProps } from '../../types';
import { DecryptType } from '../../constants';

export const ReceiverDetail = (props: ReceiverDetailProps) => {
  const {
    canDecrypt = true,
    canEdit = true,
    receiverDetail,
    authId,
    handleCopy,
    handleEdit,
    handleDecrypt,
  } = props;
  const {
    province = '',
    city = '',
    area = '',
    town = '',
    receiverTel,
    receiverNamePublic,
    receiverMobilePublic,
    receiverAddressPublic,
    receiverNameSecret,
    receiverMobileSecret,
    receiverAddressSecret,
  } = receiverDetail || {};

  const renderItem = useCallback(
    (obj: {
      title: string;
      /**明文 */
      publicValue?: string;
      /**密文 */
      secretValue?: string;
      /**解密字段类型*/
      decryptType: number;
      fieldName: string;
      /**省市区 */
      extraText?: string;
    }) => {
      const {
        title,
        publicValue,
        secretValue,
        decryptType,
        fieldName,
        extraText,
      } = obj;

      const text = `${extraText || ''}${!isNil(publicValue) ? publicValue : secretValue || ''}`;

      return (
        <>
          <Typography.Text className="whitespace-nowrap">
            {title}：
          </Typography.Text>
          <Typography.Text ellipsis title={text}>
            {text}
          </Typography.Text>
          {isNil(publicValue) && canDecrypt && secretValue ? (
            <EyeOutlined
              title="点击进行解密"
              className="cursor-pointer text-lg text-primary"
              onClick={() => handleDecrypt(decryptType, fieldName)}
            />
          ) : null}
        </>
      );
    },
    [canDecrypt, handleDecrypt],
  );

  return (
    <Flex vertical className="mt-xs">
      <Flex className="ml-sm gap-lg">
        <Flex className="w-[300px]">
          {renderItem({
            title: '姓名',
            publicValue: receiverNamePublic,
            secretValue: receiverNameSecret,
            decryptType: DecryptType.ReceiverName,
            fieldName: 'receiverNamePublic',
          }) || '-'}
        </Flex>
        <Flex className="w-[300px]">
          {renderItem({
            title: '手机',
            publicValue: receiverMobilePublic,
            secretValue: receiverMobileSecret,
            decryptType: DecryptType.ReceiverMobile,
            fieldName: 'receiverMobilePublic',
          }) || '-'}
        </Flex>
        <Flex className="w-[300px]">电话：{receiverTel || '-'}</Flex>
        <Flex className="min-w-[300px]">
          {renderItem({
            title: '地址',
            publicValue: receiverAddressPublic,
            secretValue: receiverAddressSecret,
            decryptType: DecryptType.ReceiverAddress,
            fieldName: 'receiverAddressPublic',
            extraText: `${province}${city}${area}${town}`,
          }) || '-'}
        </Flex>
      </Flex>
      <Flex className="mt-xxl" gap={12}>
        <Button onClick={handleCopy}>复制</Button>
        {canEdit ? (
          <Button authId={authId} type="primary" onClick={handleEdit}>
            修改
          </Button>
        ) : null}
      </Flex>
    </Flex>
  );
};
