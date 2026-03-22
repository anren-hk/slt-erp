import { Form, msgSuccess } from '@slt/base-ui';
import type {
  AddMerchantFormValues,
  MerchantBankInfoDTO,
} from '@/components/biz';
import { useMutation } from '@slt/net-query';
import type { MerchantRelationSaveParams } from '@slt/services';
import { merchantRelationSave } from '@slt/services';
import { TenantQueryNamePrintingType, type MerchantType } from '@slt/utils';
import { useGenSpellCode } from './useGenSpellCode';
import { useCallback, useState } from 'react';

export const useMerchantRelationSave = (
  merchantType: MerchantType,
  reload?: () => void,
) => {
  const [showCooperationDetail, setShowCooperationDetail] =
    useState<boolean>(true);
  const [form] = Form.useForm<AddMerchantFormValues>();

  const { mutate: saveMerchantRelation, isMutating } =
    useMutation(merchantRelationSave);

  const { onGenSpellCode } = useGenSpellCode(form, 'merchantCustomName');

  const handleInitForm = () => {
    form.resetFields();
    return true;
  };

  const showCooperationDetailList = useCallback(() => {
    const { merchantSupplierType } = form.getFieldsValue();

    setShowCooperationDetail(
      merchantSupplierType?.value !== TenantQueryNamePrintingType['印刷厂'],
    );
  }, [form]);

  const handleSave = (cb: () => void) => {
    void form.validateFields().then(async (values) => {
      const {
        sales,
        tagList,
        addressId,
        sendMailingInfoList,
        receiveMailingInfoList,
        mobile,
        merchantSupplierType,
        taxNumber,
        openingBank,
        bankAccount,
        financeMobile,
        bankAddress,
        bankDetailAddress,
        accountBankList: bankList = [],
        ...rest
      } = values;

      /** 过滤账户名称、开户银行、银行账号均未填写的银行 */
      const validBankLink = bankList.filter(
        (r) => !!(r?.openingBank || r?.accountName || r?.bankAccount),
      );
      /** 设置了默认银行 */
      const hasDefaultBank = validBankLink.some((r) => r?.preset);
      /** 财务信息-银行列表 */
      const accountBankList = validBankLink.reduce(
        (total: MerchantBankInfoDTO[], r, idx) => {
          // 若没有设置默认银行，则第一行为默认银行
          const { uuid, preset, ...rest } = r;
          total.push({
            ...rest,
            preset: !hasDefaultBank && idx === 0 ? true : preset,
          });
          return total;
        },
        [],
      );

      const params: MerchantRelationSaveParams = {
        ...rest,
        saleName: sales?.label || '',
        saleId: sales?.value || '',
        addressId: addressId?.at(-1) || '',
        tagIdList: tagList?.map((item) => item.value),
        sendMailingInfoList: sendMailingInfoList?.map((item) => {
          const { address, preset, ...rest } = item;
          const province = address?.[0];
          const city = address?.[1];
          const area = address?.[2];
          const town = address?.[3];
          return {
            ...rest,
            provinceId: province?.value,
            provinceName: province?.label,
            cityId: city?.value,
            cityName: city?.label,
            areaId: area?.value,
            areaName: area?.label,
            townId: town?.value,
            townName: town?.label,
            preset: preset ?? false,
          };
        }),
        receiveMailingInfoList: receiveMailingInfoList?.map((item) => {
          const { address, preset, ...rest } = item;
          const province = address?.[0];
          const city = address?.[1];
          const area = address?.[2];
          const town = address?.[3];
          return {
            ...rest,
            provinceId: province?.value,
            provinceName: province?.label,
            cityId: city?.value,
            cityName: city?.label,
            areaId: area?.value,
            areaName: area?.label,
            townId: town?.value,
            townName: town?.label,
            preset: preset ?? false,
          };
        }),
        merchantType,
        mobile: mobile === '' ? undefined : mobile,
        merchantSupplierType: merchantSupplierType?.value,
        accountBankList,
        financeInfoVO: {
          taxNumber,
          openingBank,
          bankAccount,
          mobile: financeMobile,
          detailAddress: bankDetailAddress,
          provinceId: bankAddress?.[0],
          cityId: bankAddress?.[1],
          areaId: bankAddress?.[2],
          townId: bankAddress?.[3],
        },
      };

      const res = await saveMerchantRelation(params);
      if (res.success) {
        msgSuccess('新增成功');
        reload?.();
        cb?.();
      }
    });
  };

  return {
    form,
    isMutating,
    showCooperationDetail,
    showCooperationDetailList,
    handleSave,
    handleInitForm,
    onMerchantNameBlur: onGenSpellCode,
  };
};
