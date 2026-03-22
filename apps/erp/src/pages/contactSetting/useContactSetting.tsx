import { DeliveryTime } from '@/constants/common';
import { useIsExistInviteParams } from '@/hooks/useIsExistInviteParams';
import { useActions } from '@/store/system';
import {
  Flex,
  Form,
  msgSuccess,
  Typography,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import { enumTransformArray, parseJSON } from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  basicGoodsCategoryQuery,
  bmsDistributionMallGet,
  bmsDistributionMallUpdate,
} from '@slt/services';
import { echoUploadImg } from '@slt/utils';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CipherPlatform } from './components/CipherPlatform';
import { ContactFormList } from './components/ContactFormList';
import { ViewExampleModal } from './components/ViewExampleModal';

export const useContactSetting = () => {
  const [inviteParams] = useIsExistInviteParams();
  const [form] = Form.useForm<any>();
  const addressCascaderRef = useRef<AddressCascaderRef>(null);
  const [formValues, setFormValues] = useState<any>({});
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();
  // const { setOpen } = useTechnologySupportOpened();

  const { mutate: getContactInfo, isMutating: isLoading } = useMutation(
    bmsDistributionMallGet,
  );

  const { mutate: updateContactInfo, isMutating } = useMutation(
    bmsDistributionMallUpdate,
  );

  const initForm = useCallback(async () => {
    let timer = null;
    const res = await getContactInfo({ ...inviteParams });
    if (res.success && res.data) {
      const contactInfo = res.data;
      const {
        companyLogo = '',
        contactQrCode = '',
        contactPersonInfo,
        mainBusinessCategoryList,
        deliveryStreetAddressIdList = [],
        ...rest
      } = contactInfo;
      const data = {
        ...rest,
        contactPersonInfo: contactPersonInfo
          ? parseJSON(contactPersonInfo, 'array')
          : [{ name: '', contact: '' }],
        mainBusinessCategoryArr: mainBusinessCategoryList?.map((el) => el.id),
        companyLogo: companyLogo ? [echoUploadImg(companyLogo)] : undefined,
        deliveryCityAddressId: deliveryStreetAddressIdList,
        contactQrCode: contactQrCode
          ? [echoUploadImg(contactQrCode)]
          : undefined,
      };
      setFormValues(data);
      timer = setTimeout(() => {
        form.resetFields();
        addressCascaderRef?.current?.onManualTriggerEcho(
          deliveryStreetAddressIdList.length > 0
            ? deliveryStreetAddressIdList
            : [],
        );
      }, 100);
    }
    return () => {
      addressCascaderRef?.current?.onManualTriggerEcho([]);
      form.resetFields();
      timer && clearTimeout(timer);
    };
  }, [form, addressCascaderRef, getContactInfo]);
  useLayoutEffect(() => {
    initForm();
  }, [initForm]);
  const baseInfoConfigs: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'companyLogo',
        type: 'mediaUpload',
        formItemProps: {
          label: '公司logo',
          name: 'companyLogo',
          extra:
            '文件大小限制10M以内；设置后，将在选品市场和您的分销商城中展示',
        },
      },
      {
        key: 'companyName',
        type: 'input',
        fieldProps: {
          maxLength: 50,
        },
        formItemProps: {
          label: '公司名称',
          name: 'companyName',
          rules: [{ required: true, message: '公司名称必填' }],
        },
      },
      {
        key: 'mainBusinessCategoryArr',
        type: 'apiSelect',
        formItemProps: {
          label: '主营类目',
          name: 'mainBusinessCategoryArr',
          rules: [{ required: true, message: '主营类目必填' }],
        },
        fieldProps: {
          mode: 'multiple',
          request: basicGoodsCategoryQuery,
          searchKey: 'categoryName',
          params: {
            enable: true,
            selfAndSubSearchId: '-1',
            page: 1,
          },
        },
      },
      {
        key: 'platformSupportEncryptList',
        formItemProps: {
          label: '密文平台',
          name: 'platformSupportEncryptList',
          // extra: (
          //   <Flex>
          //     <Typography.Text type="secondary">
          //       支持密文平台不支持修改,若需修改需联系书链通
          //       <Typography.Link onClick={() => setOpen(true)}>
          //         技术支持或商务
          //       </Typography.Link>
          //     </Typography.Text>
          //   </Flex>
          // ),
        },
        renderFormItem: () => {
          return <CipherPlatform />;
        },
      },
      {
        key: 'merchantDescription',
        type: 'textarea',
        fieldProps: {
          maxLength: 500,
          showCount: true,
        },
        formItemProps: {
          label: '商家简介',
          name: 'merchantDescription',
          rules: [{ required: true, message: '商家简介必填' }],
        },
      },
    ];
  }, []);

  const contactInfoConfigs: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'contactPersonInfo',
        needFormItemWrap: false,
        renderFormItem: () => <ContactFormList name="contactPersonInfo" />,
      },
      {
        key: 'contactQrCode',
        type: 'mediaUpload',
        formItemProps: {
          label: '联系方式二维码',
          name: 'contactQrCode',
          extra:
            '上传微信、QQ、企业微信二维码,客户能在【选品市场】或【分销商城】查看并扫码添加联系您',
        },
      },
      {
        key: 'contactViewType',
        type: 'radio',
        fieldProps: {
          options: [
            { label: '仅合作商家可见', value: 1 },
            { label: '全部商家可见', value: 2 },
          ],
        },
        formItemProps: {
          label: '查看权限',
          name: 'contactViewType',
          extra: (
            <Flex gap={4}>
              <Typography.Text type="secondary">
                该设置将会在【选品市场】和【分销商城】中生效
              </Typography.Text>
              <ViewExampleModal />
            </Flex>
          ),
        },
      },
    ];
  }, []);

  const deliveryInfoConfigs: FormItemConfigDTO[] = useMemo(() => {
    return [
      {
        key: 'deliveryTime',
        type: 'select',
        fieldProps: {
          allowClear: true,
          options: enumTransformArray(DeliveryTime),
        },
        formItemProps: {
          label: '发货时效',
          name: 'deliveryTime',
        },
      },
      {
        key: 'deliveryCityAddressId',
        formItemProps: {
          label: '发货地址',
          name: 'deliveryCityAddressId',
          className: 'mb-sm',
        },
        renderFormItem: () => (
          <AddressCascader
            placeholder="请选择发货地址"
            allowClear
            ref={addressCascaderRef}
            labelInValue={false}
          />
        ),
      },
      {
        key: 'deliveryAreaDetail',
        type: 'textarea',
        fieldProps: {
          maxLength: 60,
          showCount: true,
          placeholder: '请输入详细地址',
        },
        formItemProps: {
          label: null,
          className: 'ml-[100px] w-full',
          name: 'deliveryAreaDetail',
        },
      },
    ];
  }, []);

  const handleSave = () => {
    form.validateFields().then(async (values) => {
      const {
        platformSupportEncryptList = [],
        companyLogo = [],
        contactPersonInfo,
        contactQrCode = [],
        deliveryCityAddressId = [],
        ...rest
      } = values;
      const [province, city, district, street] = deliveryCityAddressId;

      const params = {
        ...rest,
        updateType: 1, //1:修改联系人信息
        companyLogo: companyLogo[0]?.url || '',
        contactQrCode: contactQrCode[0]?.url || '',
        contactPersonInfo: JSON.stringify(contactPersonInfo),
        deliveryCityAddressId: city || '',
        deliveryTime: rest.deliveryTime || '',
        deliveryStreetAddressId:
          deliveryCityAddressId?.[deliveryCityAddressId?.length - 1] || '',
      };
      const res = await updateContactInfo(params);
      if (res.success) {
        msgSuccess('保存成功');
        closeAndRefreshPrevTab();
      }
    });
  };

  const handleCancel = () => {
    closeActiveTab();
  };

  return {
    baseInfoConfigs,
    contactInfoConfigs,
    deliveryInfoConfigs,
    form,
    formValues,
    isLoading,
    isMutating,
    handleCancel,
    handleSave,
  };
};
