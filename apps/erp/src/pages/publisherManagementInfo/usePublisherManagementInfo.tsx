import { useActions, useTabSearchParams } from '@/store/system';
import { useMutation } from '@slt/net-query';
import { Form } from '@slt/base-ui';

import {
  businessDataCheckUsed,
  publisherMerchantCreateOrUpdate,
  publisherMerchantQuery,
  type PublisherInfoVo,
} from '@slt/services';

import { useCallback, useEffect, useState } from 'react';
import { useAddressEcho } from '@/hooks/bizHooks';
import { isNil } from 'lodash-es';

type UsePublisherManagementInfoProps = {
  type: 'edit' | 'add';
};

export const usePublisherManagementInfo = (
  props: UsePublisherManagementInfoProps,
) => {
  const { type } = props;
  const [disablePublisherInfo, setDisablePublisherInfo] = useState(true);
  const [formData, setFormData] = useState<PublisherInfoVo>();
  const [form] = Form.useForm<PublisherInfoVo>();

  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();

  const { queryAddressIds } = useAddressEcho({ labelInValue: false });

  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') ?? '';

  const { mutate: addOrEditPublisherMerchant, isMutating } = useMutation(
    publisherMerchantCreateOrUpdate,
  );
  const { mutate: businessDataCheck } = useMutation(businessDataCheckUsed);

  const { mutate: getPublisherMerchantQuery, isMutating: isLoading } =
    useMutation(publisherMerchantQuery);

  const getFormData = useCallback(
    async (id: string | undefined) => {
      if (!isNil(id)) {
        const res = await getPublisherMerchantQuery({ id });
        if (res.success && res.data) {
          const { baseInfo, contactInfo } = res.data;
          const { merchantCustomName, publisherId, id } = baseInfo;
          // 判断此供应商是否被单据引用，如果发生了业务，编辑出版社时出版社名称需要被禁用
          const resCheck = await businessDataCheck({
            dataType: 16,
            dataId: id,
          });
          if (resCheck.success) {
            setDisablePublisherInfo(resCheck.data ?? true);
          }

          form.setFieldsValue(res.data);
          form.setFieldValue(['baseInfo', 'publisherInfo'], {
            label: merchantCustomName,
            value: publisherId,
          });
          // 地址处理
          const { addressId, mobile } = contactInfo;
          if (!isNil(addressId) && addressId !== '-1') {
            const addressItems = await queryAddressIds(addressId);
            form.setFieldValue(['contactInfo', 'addressInfo'], addressItems);
          }

          // 出版社处理
          baseInfo.merchantCustomName = merchantCustomName;
          baseInfo.publisherId = publisherId;

          setFormData(res.data);
        }
      }
    },
    [
      form,
      setDisablePublisherInfo,
      getPublisherMerchantQuery,
      businessDataCheck,
      queryAddressIds,
    ],
  );

  useEffect(() => {
    if (id) {
      getFormData(id);
    }
  }, [getFormData, id]);

  const handleCancel = useCallback(() => {
    closeActiveTab();
  }, [closeActiveTab]);

  // 保存
  const handleSave = useCallback(async () => {
    form.validateFields().then(async (values) => {
      const { baseInfo, contactInfo } = values;
      // TODO:还需要优化逻辑
      if (
        baseInfo?.publisherInfo &&
        typeof baseInfo?.publisherInfo === 'object'
      ) {
        const { label, value } = baseInfo.publisherInfo;
        baseInfo.merchantCustomName = label;
        baseInfo.publisherId = value;
      } else {
        const { publisherId = 0, merchantCustomName = '' } =
          formData?.baseInfo || {};
        baseInfo.merchantCustomName = merchantCustomName;
        baseInfo.publisherId = publisherId;
      }

      if (contactInfo?.addressInfo) {
        contactInfo.addressId = contactInfo.addressInfo.at(-1) || '';
      }

      delete baseInfo.publisherInfo;

      if (type === 'edit') {
        values.id = id;
      }

      const res = await addOrEditPublisherMerchant(values);
      if (res.success) {
        closeAndRefreshPrevTab();
      }
    });
  }, [
    formData,
    id,
    form,
    type,
    addOrEditPublisherMerchant,
    closeAndRefreshPrevTab,
  ]);

  return {
    form,
    formData,
    isLoading,
    isMutating,
    disablePublisherInfo,
    handleCancel,
    handleSave,
  };
};
