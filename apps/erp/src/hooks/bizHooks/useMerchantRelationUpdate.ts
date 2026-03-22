import { useMutation, useQuery } from '@slt/net-query';
import type {
  MailingInfoDTO,
  MerchantDetailDTO,
  MerchantRelationUpdateParams,
} from '@slt/services';
import {
  merchantRelationUpdate,
  supplierMerchantGet,
  distributorMerchantGet,
} from '@slt/services';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Form, Modal, msgInfo, msgSuccess, type StrOption } from '@slt/base-ui';
import {
  BusinessPurposeType,
  CooperativeStatusEnum,
  MerchantType,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import type {
  AddMerchantFormValues,
  MerchantBankInfoDTO,
} from '@/components/biz';
import { useActions, useTabSearchParams } from '@/store/system';
import { useGenSpellCode } from './useGenSpellCode';
import { isNil } from 'lodash-es';
import { v4 as uuidV4 } from 'uuid';

export const useMerchantRelationUpdate = (merchantType: MerchantType) => {
  const [form] = Form.useForm<AddMerchantFormValues>();

  const [showSynergyConfig, setShowSynergyConfig] = useState(false);
  const [showCooperationDetail, setShowCooperationDetail] =
    useState<boolean>(true);
  const { closeActiveTab, closeAndRefreshPrevTab } = useActions();

  const { onGenSpellCode } = useGenSpellCode(form, 'merchantCustomName');

  const searchParams = useTabSearchParams();
  const { mutate: updateMerchantRelation, isMutating } = useMutation(
    merchantRelationUpdate,
  );

  const id = searchParams.get('id') ?? '';

  const { data, isLoading } = useQuery<MerchantDetailDTO>(
    merchantType === MerchantType.SUPPLIER
      ? supplierMerchantGet(id)
      : distributorMerchantGet(id),
    {
      noCache: true,
    },
  );

  const handleSwitchChange = useCallback(
    (val: boolean) => {
      const { cooperateStatus } = data || {};

      if (cooperateStatus === CooperativeStatusEnum['已合作'] && !val) {
        msgInfo('已合作状态不允许关闭财务协同');
        form.setFieldValue('billSynergy', true);
        return; // 阻止状态切换
      }

      form.setFieldValue('billSynergy', val);
    },
    [data, form],
  );

  const showCooperationDetailList = useCallback(() => {
    const { merchantSupplierType: getMerchantSupplierType } =
      form.getFieldsValue();

    setShowCooperationDetail(
      getMerchantSupplierType?.value !== TenantQueryNamePrintingType['印刷厂'],
    );
  }, [form]);

  const formatEchoMailingInfo = useCallback((item: MailingInfoDTO) => {
    const {
      provinceId,
      provinceName = '',
      cityId,
      cityName = '',
      areaId,
      areaName = '',
      townId,
      townName = '',
      ...rest
    } = item;

    let address: Array<StrOption> = [];
    if (provinceId) {
      address = [
        { label: provinceName, value: provinceId },
        { label: cityName, value: cityId },
        { label: areaName, value: areaId },
        { label: townName, value: townId },
      ].reduce((total: StrOption[], i) => {
        if (i.value) {
          total.push({ value: i.value, label: i.label });
        }
        return total;
      }, []);
    }

    return { ...rest, address };
  }, []);

  const echoMerchantDetail = useMemo(() => {
    const {
      merchantBaseInfo,
      merchantContactInfo,
      tagList,
      sendMailingInfoList,
      receiveMailingInfoList,
      cooperateStatus,
      accountBankList,
      financeInfoVO: financeVO,
      ...rest
    } = data ?? {};
    const { cascadeNodeIdList, ...restMerchantContactInfo } =
      merchantContactInfo ?? {};
    const { merchantSupplierType, merchantSupplierTypeDesc } =
      merchantBaseInfo || {};

    if (!isNil(merchantSupplierType)) {
      setShowCooperationDetail(
        merchantSupplierType !== TenantQueryNamePrintingType.印刷厂,
      );
    }
    if (cooperateStatus === CooperativeStatusEnum['已合作']) {
      setShowSynergyConfig(true);
    }

    let bankAddress: string[] = [];
    if (financeVO?.provinceId) {
      // 财务信息-开户银行地址(接口返回的地址id是级联的，不会存在跳一级的情况，直接过滤掉空值)
      const { provinceId, cityId, areaId, townId } = financeVO;
      bankAddress = [provinceId, cityId, areaId, townId].filter(
        Boolean,
      ) as string[];
    }

    return {
      ...rest,
      ...restMerchantContactInfo,
      ...merchantBaseInfo,
      cooperateStatus,
      merchantSupplierType: {
        label: merchantSupplierTypeDesc,
        value: merchantSupplierType,
      },
      sales: {
        label: merchantBaseInfo?.saleName,
        value: merchantBaseInfo?.saleId,
      },
      tagList: tagList?.map((item) => ({
        label: item.tagName,
        value: item.id,
      })),
      sendMailingInfoList: sendMailingInfoList?.map((item) =>
        formatEchoMailingInfo(item),
      ),
      receiveMailingInfoList: receiveMailingInfoList?.map((item) =>
        formatEchoMailingInfo(item),
      ),
      addressId: cascadeNodeIdList,
      accountBankList: accountBankList?.map((r) => ({ ...r, uuid: uuidV4() })),
      taxNumber: financeVO?.taxNumber,
      openingBank: financeVO?.openingBank,
      bankAccount: financeVO?.bankAccount,
      financeMobile: financeVO?.mobile,
      bankDetailAddress: financeVO?.detailAddress,
      bankAddress,
    };
  }, [data, formatEchoMailingInfo]);

  useEffect(() => {
    data && form.resetFields();
  }, [data, form]);

  const handleSaveRequest = async (
    values: AddMerchantFormValues,
    echoData: { distributorTenantName?: string; lastProxyDelivery?: boolean },
  ) => {
    const { distributorTenantName, lastProxyDelivery: echoLastProxyDelivery } =
      echoData;
    const {
      sales,
      tagList,
      cooperateStatusDesc,
      addressId,
      lastProxyDelivery,
      lastProxyDeliveryDesc,
      sendMailingInfoList,
      receiveMailingInfoList,
      mobile,
      merchantSupplierType,
      bankAddress,
      bankDetailAddress,
      taxNumber,
      openingBank,
      bankAccount,
      financeMobile,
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

    const params: MerchantRelationUpdateParams = {
      ...rest,
      id: Number(id),
      tagIdList: tagList?.map((item) => item.value),
      addressId: addressId?.at(-1) || '',
      saleName: sales?.label || '',
      saleId: sales?.value || '',
      merchantType,
      lastProxyDelivery: distributorTenantName
        ? lastProxyDelivery
        : echoLastProxyDelivery,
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
    const res = await updateMerchantRelation(params);
    if (res.success) {
      msgSuccess('修改成功');
      closeAndRefreshPrevTab();
    }
  };

  const handleSave = () => {
    void form.validateFields().then((values) => {
      const {
        cooperationDetailList,
        distributorTenantName,
        lastProxyDelivery,
      } = echoMerchantDetail;
      // 是否已开启线上分销
      const isOnlineDistributionOn = cooperationDetailList?.find(
        (item) =>
          item.businessPurpose === BusinessPurposeType.OnlineDistribution,
      );
      // 是否关闭线上分销
      const closeOnlineDistribution = !cooperationDetailList?.find(
        (item) =>
          item.businessPurpose === BusinessPurposeType.OnlineDistribution,
      );

      const { value } = values?.merchantSupplierType || {};
      if (value === TenantQueryNamePrintingType['印刷厂']) {
        values.cooperationDetailList = cooperationDetailList || [];
      }

      if (isOnlineDistributionOn && closeOnlineDistribution) {
        Modal.confirm({
          title: '确定关闭线上分销的业务用途吗?',
          content:
            '关闭后，分销合作状态将变更为未合作，若后续需新增此业务，需要重新申请分销合作',
          onOk: () => {
            void handleSaveRequest(values, {
              distributorTenantName,
              lastProxyDelivery,
            });
          },
        });
      } else {
        void handleSaveRequest(values, {
          distributorTenantName,
          lastProxyDelivery,
        });
      }
    });
  };

  const handleCancel = () => {
    closeActiveTab();
  };

  return {
    form,
    isLoading,
    isMutating,
    echoMerchantDetail,
    showSynergyConfig,
    showCooperationDetail,
    handleSave,
    handleCancel,
    onMerchantNameBlur: onGenSpellCode,
    showCooperationDetailList,
    handleSwitchChange,
  };
};
