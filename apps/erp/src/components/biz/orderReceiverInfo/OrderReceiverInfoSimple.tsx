import { useCallback } from 'react';
import { isNil } from 'lodash-es';
import { EyeOutlined, Flex } from '@slt/base-ui';
import { useCommonReceiverInfo } from './useCommonReceiverInfo';
import type { OrderReceiverInfoProps } from './types';
import { DecryptType } from './constants';

/**订单处理列表-收货人信息-数据解密*/
export const OrderReceiverInfoSimple = (props: OrderReceiverInfoProps) => {
  const {
    canDecrypt,
    receiverDetail,
    isDesensitization,
    handleDecryptPlaintext,
    handleDecrypt,
  } = useCommonReceiverInfo(props);

  const {
    province = '',
    city = '',
    area = '',
    town = '',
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
      const { publicValue, secretValue, decryptType, fieldName, extraText } =
        obj;
      const text = `${extraText || ''}${!isNil(publicValue) ? publicValue : secretValue || ''}`;
      const showBtn = isNil(publicValue) && canDecrypt && secretValue;

      return (
        <div className={showBtn ? 'group relative hover:bg-primary-bg' : ''}>
          <div className="whitespace-pre-wrap break-all opacity-100 group-hover:opacity-30">
            {text}
          </div>
          {showBtn ? (
            <div className="absolute left-0 top-0 flex h-full w-full items-center justify-center opacity-0 group-hover:opacity-100">
              <EyeOutlined
                title="点击进行解密"
                className="cursor-pointer text-lg text-primary"
                onClick={() =>
                  isDesensitization
                    ? handleDecryptPlaintext()
                    : handleDecrypt(decryptType, fieldName)
                }
              />
            </div>
          ) : null}
        </div>
      );
    },
    [canDecrypt, handleDecrypt, handleDecryptPlaintext, isDesensitization],
  );

  return (
    <Flex wrap>
      {renderItem({
        title: '姓名',
        publicValue: receiverNamePublic,
        secretValue: receiverNameSecret,
        decryptType: DecryptType.ReceiverName,
        fieldName: 'receiverNamePublic',
      }) || '-'}
      <span className="px-xxs" />
      {renderItem({
        title: '手机',
        publicValue: receiverMobilePublic,
        secretValue: receiverMobileSecret,
        decryptType: DecryptType.ReceiverMobile,
        fieldName: 'receiverMobilePublic',
      }) || '-'}
      <Flex>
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
  );
};
