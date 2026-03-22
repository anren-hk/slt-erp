import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Form, msgSuccess } from '@slt/base-ui';
import type { AddressCascaderRef } from '@slt/biz-ui';
import { copyToClipboard } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  omsMallOrderReceiveInfoDecrypt,
  omsOrderModifyAddress,
  omsSaleOrderReceiveInfoDecrypt,
} from '@slt/services';
import type { AddressRecognitionData } from '@/components/biz';
import { DecryptType } from './constants';
import type {
  OrderReceiverInfoProps,
  ReceiverDetailDTO,
  ReceiverFormFieldProps,
} from './types';

export const useCommonReceiverInfo = (props: OrderReceiverInfoProps) => {
  const {
    canEdit = true,
    canDecrypt = true,
    isPlaintextDesensitization = false,
    type,
    isPlaintext,
    receiverInfo,
    orderId,
    mallOrderId,
    afterEditCallback,
    handleDecryptCallback,
  } = props;
  const [showForm, setShowForm] = useState(false);
  const [receiverDetail, setReceiverDetail] = useState<ReceiverDetailDTO>();
  /**是否明文脱敏 */
  const [isDesensitization, setIsDesensitization] = useState(
    isPlaintextDesensitization,
  );

  const addressCascaderRef = useRef<AddressCascaderRef>(null);

  const { mutate: editReceiverInfo, isMutating: isLoading } = useMutation(
    omsOrderModifyAddress,
  );
  const { mutate: mallOrderDecryptReceiveInfo } = useMutation(
    omsMallOrderReceiveInfoDecrypt,
  );
  const { mutate: saleOrderDecryptReceiveInfo } = useMutation(
    omsSaleOrderReceiveInfoDecrypt,
  );

  const [form] = Form.useForm<ReceiverFormFieldProps>();

  const {
    province = '',
    city = '',
    area = '',
    town = '',
    lastAddressId,
    receiverTel,
    receiverNamePublic,
    receiverMobilePublic,
    receiverAddressPublic,
    receiverNameSecret,
    receiverMobileSecret,
    receiverAddressSecret,
  } = receiverDetail || {};

  const {
    receiverNameFieldName,
    receiverMobileFiledName,
    receiverAddressFieldName,
  } = useMemo(() => {
    const name = isPlaintext && !isDesensitization ? 'Public' : 'Secret';
    return {
      receiverNameFieldName: `receiverName${name}`,
      receiverMobileFiledName: `receiverMobile${name}`,
      receiverAddressFieldName: `receiverAddress${name}`,
    };
  }, [isDesensitization, isPlaintext]);

  const handleInit = useCallback(() => {
    const {
      receiverName = '',
      receiverMobile = '',
      receiverTel = '',
      province = '',
      city = '',
      area = '',
      town = '',
      receiverAddress = '',
      lastAddressId,
    } = receiverInfo || {};

    let obj: ReceiverDetailDTO = {
      receiverTel,
      province,
      city,
      area,
      town,
      lastAddressId,
      [receiverNameFieldName]: receiverName,
      [receiverMobileFiledName]: receiverMobile,
      [receiverAddressFieldName]: receiverAddress,
    };

    /**明文脱敏
     * 脱敏规则：
     * 姓名：姓**，例如：李**
     * 手机号：保留前三位后四位，例如：188****8888
     * 地址：详细地址中的数字全部脱敏
     */
    if (isPlaintext && isDesensitization) {
      obj = {
        ...obj,
        [receiverNameFieldName]: receiverName
          ? `${receiverName.charAt(0)}${'*'.repeat(receiverName.length - 1)}`
          : '',
        [receiverMobileFiledName]: receiverMobile
          ? `${receiverMobile.slice(0, 3)}****${receiverMobile.slice(-4)}`
          : '',
        [receiverAddressFieldName]: receiverAddress
          ? `${receiverAddress?.replace(/\d/g, '*')}`
          : '',
      };
    }

    setShowForm(false);
    setReceiverDetail(obj);
  }, [
    isDesensitization,
    isPlaintext,
    receiverAddressFieldName,
    receiverInfo,
    receiverMobileFiledName,
    receiverNameFieldName,
  ]);

  useEffect(() => {
    handleInit();
  }, [handleInit, receiverInfo]);

  /**编辑-表单初始化 */
  const handleEdit = useCallback(() => {
    setShowForm(true);
    /**密文编辑时，只需回显省市区*/
    const initValues = {
      receiverTel,
      receiverName: receiverNamePublic,
      receiverMobile: receiverMobilePublic,
      receiverAddress: receiverAddressPublic,
      address: lastAddressId
        ? [{ label: town, value: lastAddressId }]
        : undefined,
    };
    form.setFieldsValue(initValues);
  }, [
    form,
    lastAddressId,
    receiverAddressPublic,
    receiverMobilePublic,
    receiverNamePublic,
    receiverTel,
    town,
  ]);

  const handleCancel = useCallback(() => {
    setShowForm(false);
  }, []);

  /**修改收件人信息 */
  const handleSave = useCallback(() => {
    void form.validateFields().then(async (values) => {
      const {
        receiverName,
        receiverMobile,
        receiverTel,
        address,
        receiverAddress,
      } = values;
      const [province, city, area, town] = address || [];

      const commonParams = {
        receiverTel,
        province: province?.label,
        city: city?.label,
        area: area?.label,
        town: town?.label,
        lastAddressId: town?.value || area?.value, //订单处理地址支持只选到区级
      };
      const params = {
        saleOrderId: orderId,
        receiverName,
        receiverMobile,
        receiverAddress,
        ...commonParams,
      };
      const res = await editReceiverInfo(params);
      if (res.success) {
        msgSuccess('修改成功');
        handleCancel();
        setReceiverDetail({
          ...receiverDetail,
          ...commonParams,
          [receiverNameFieldName]: receiverName,
          [receiverMobileFiledName]: receiverMobile,
          [receiverAddressFieldName]: receiverAddress,
        });
        afterEditCallback?.();
      }
    });
  }, [
    afterEditCallback,
    editReceiverInfo,
    form,
    handleCancel,
    orderId,
    receiverAddressFieldName,
    receiverDetail,
    receiverMobileFiledName,
    receiverNameFieldName,
  ]);

  /**密文解密 */
  const handleDecrypt = useCallback(
    async (decryptType: DecryptType, fieldName: string) => {
      const { province, city, area, town } = receiverDetail || {};
      const provinces = `${province}${city}${area}${town}`;
      if (mallOrderId) {
        const params = {
          decryptType,
          mallOrderIdList: type !== 'order' ? [mallOrderId] : undefined,
          saleOrderId: type === 'order' ? orderId : undefined,
        };
        const api =
          type === 'order'
            ? saleOrderDecryptReceiveInfo
            : mallOrderDecryptReceiveInfo;
        const res = handleDecryptCallback
          ? await handleDecryptCallback(decryptType)
          : await api(params);
        if (res.success) {
          let text = res.data as string;

          /** 地址解密-只需要详细地址，部分平台解密后会返回完整地址：小红书 **/
          if (
            decryptType === DecryptType.ReceiverAddress &&
            text?.indexOf(provinces) === 0
          ) {
            text = text?.slice(provinces?.length || 0);
          }

          setReceiverDetail({
            ...receiverDetail,
            [fieldName]: text,
          });
        }
      }
    },
    [
      mallOrderDecryptReceiveInfo,
      mallOrderId,
      orderId,
      receiverDetail,
      saleOrderDecryptReceiveInfo,
      type,
      handleDecryptCallback,
    ],
  );

  /**明文脱敏解密-解密其中一个后所有都展示明文*/
  const handleDecryptPlaintext = useCallback(() => {
    const {
      receiverName = '',
      receiverMobile = '',
      receiverAddress = '',
    } = receiverInfo || {};
    setReceiverDetail({
      ...receiverDetail,
      receiverNamePublic: receiverName,
      receiverMobilePublic: receiverMobile,
      receiverAddressPublic: receiverAddress,
    });
    setIsDesensitization(false);
  }, [receiverDetail, receiverInfo]);

  /**复制 */
  const handleCopy = useCallback(async () => {
    const address = `${province || ''}${city || ''}${area || ''}${town || ''}${
      receiverAddressPublic || receiverAddressSecret || ''
    }`;
    const finalAddress = address.trim() === '' ? '-' : address;
    await copyToClipboard(
      `姓名：${receiverNamePublic || receiverNameSecret || '-'}、手机：${receiverMobilePublic || receiverMobileSecret || '-'}、电话：${receiverTel || '-'}、地址：${finalAddress || '-'}`,
    );
    msgSuccess('复制成功');
  }, [
    province,
    city,
    area,
    town,
    receiverAddressPublic,
    receiverAddressSecret,
    receiverNamePublic,
    receiverNameSecret,
    receiverMobilePublic,
    receiverMobileSecret,
    receiverTel,
  ]);

  /**智能识别回调 */
  const handleAddressRecognitionEcho = useCallback(
    (obj: AddressRecognitionData) => {
      const { name, phone, tel, lastNode, detailAddress } = obj;
      name && form?.setFieldValue('receiverName', name);
      phone && form?.setFieldValue('receiverMobile', phone);
      tel && form?.setFieldValue('receiverTel', tel);
      detailAddress && form?.setFieldValue('receiverAddress', detailAddress);
      if (lastNode) {
        form?.setFieldValue('address', [lastNode]);
        addressCascaderRef?.current?.onManualTriggerEcho([lastNode]);
      }
    },
    [form],
  );

  return {
    ...props,
    canEdit,
    canDecrypt,
    isLoading,
    addressCascaderRef,
    form,
    showForm,
    receiverDetail,
    isDesensitization,
    handleCopy,
    handleEdit,
    handleSave,
    handleCancel,
    handleDecrypt,
    handleDecryptPlaintext,
    handleAddressRecognitionEcho,
  };
};
