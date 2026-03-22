import type { FormInstance } from '@slt/base-ui';
import { defaultDateFormat, toNumber } from '@slt/base-utils';
import { net } from '@slt/net';
import {
  financeExpenseAndOtherIncomeBillGet,
  financeReceiveAndPaymentBillQueryOrder,
  type AutoConditionFormValues,
  type CommonDateType,
} from '@slt/services';
import {
  BillTypeEnum,
  getDateTimeRangesMap,
  isNilOrEmptyString,
  MerchantType,
  type CommonSelectEnumString,
} from '@slt/utils';
import { useMount } from 'ahooks';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ApportionDetailTypeEnum,
  type BaseBillFormValues,
  type ShareConfigInfoFormValues,
} from '../BaseBillDetail.types';
import { getBusinessDataByBillData } from '@/utils/bill';
import { billTypeOptions } from '../apportionDetail/constants';
import { isNil } from 'lodash-es';
import { UploadStatus } from '@slt/upload-core';
import { getFileTypeByNumber } from '@/utils/fileTypeAbout';

export const useEditData = (props: {
  id?: string | null;
  form: FormInstance;
  billType: BillTypeEnum;
  setShowExpireTime: (value: boolean) => void;
  setBusinessTypes: React.Dispatch<
    React.SetStateAction<CommonSelectEnumString[]>
  >;
  setCustomerType: React.Dispatch<
    React.SetStateAction<MerchantType | undefined>
  >;
}) => {
  const {
    id,
    form,
    billType,
    setShowExpireTime,
    setBusinessTypes,
    setCustomerType,
  } = props;

  const [loading, setLoading] = useState<boolean>(false);
  const [initialData, setInitialData] = useState<BaseBillFormValues>();

  const fetchResponse = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['费用单']:
      case BillTypeEnum['其他收入单']:
        return financeExpenseAndOtherIncomeBillGet;
      case BillTypeEnum['收款单']:
      case BillTypeEnum['付款单']:
        return financeReceiveAndPaymentBillQueryOrder;
      default:
        return financeReceiveAndPaymentBillQueryOrder;
    }
  }, [billType]);

  const fetchData = useCallback(async () => {
    if (id) {
      setLoading(true);
      const res = await net.fetch(fetchResponse({ id })).finally(() => {
        setLoading(false);
      });
      if (res.data) {
        const {
          billDateTime,
          customerId,
          customerName = '',
          salesManId,
          salesManName = '',
          detailList,
          shopId,
          shopName,
          shareConfigInfo,
          departmentCascadeIdList,
          settleAccountId,
          settleAccountName = '',
          settlementType,
          settlementTypeName = '',
          settlementTime,
          merchantType,
          billAttachmentList,
          ...rest
        } = res.data;

        if (
          billType === BillTypeEnum['其他收入单'] &&
          merchantType === MerchantType.DISTRIBUTOR
        ) {
          // 其他收入单，结算单位为客户类型，展示到期时间
          setShowExpireTime(true);
        }
        if (billType === BillTypeEnum['费用单']) {
          setCustomerType(merchantType);
        }

        const { autoCondition, manualShareData, ...restShareConfigInfo } =
          shareConfigInfo || {};
        const { shareMode } = restShareConfigInfo;
        const {
          billStartTime,
          billEndTime,
          shopInfoList,
          ...restAutoCondition
        } = autoCondition || {};
        const newShopIds = shopInfoList?.map((item) => ({
          label: item.shopName as string,
          value: item.shopId,
        }));

        const newAutoCondition: AutoConditionFormValues = {
          ...restAutoCondition,
          shopIds: newShopIds,
        };
        if (billStartTime && billEndTime) {
          newAutoCondition.billTimeRange = [
            dayjs(billStartTime, defaultDateFormat.time),
            dayjs(billEndTime, defaultDateFormat.time),
          ];
        } else {
          newAutoCondition.billTimeRange = getDateTimeRangesMap()
            .currentDay as [CommonDateType, CommonDateType];
        }

        const {
          startTime,
          endTime,
          shareBillAmountList,
          shareShopAmountList,
          ...restManualShareData
        } = manualShareData || {};

        const newShareBillAmountList = shareBillAmountList?.map((item) => {
          const {
            categoryShareAmountList,
            apportionAmount: defaultApportionAmount,
          } = item;
          const hasDataShareAmountList = categoryShareAmountList?.filter(
            (i) => !isNilOrEmptyString(i.shareAmount) && i.categoryId !== '0',
          );

          const apportionAmount =
            hasDataShareAmountList && hasDataShareAmountList?.length > 0
              ? hasDataShareAmountList?.reduce((sum, item) => {
                  return sum + Number(item?.shareAmount ?? 0);
                }, 0)
              : undefined;

          return {
            ...item,
            apportionAmount: !isNil(apportionAmount)
              ? apportionAmount
              : defaultApportionAmount,
          };
        });
        const newShareShopAmountList = shareShopAmountList?.map((item) => {
          const {
            categoryShareAmountList,
            apportionAmount: defaultApportionAmount,
          } = item;
          const hasDataShareAmountList = categoryShareAmountList?.filter(
            (i) => !isNilOrEmptyString(i.shareAmount) && i.categoryId !== '0',
          );
          const apportionAmount =
            hasDataShareAmountList && hasDataShareAmountList?.length > 0
              ? hasDataShareAmountList?.reduce((sum, item) => {
                  return sum + Number(item?.shareAmount ?? 0);
                }, 0)
              : undefined;

          return {
            ...item,
            apportionAmount: !isNil(apportionAmount)
              ? apportionAmount
              : defaultApportionAmount,
          };
        });

        const newManualShareData = {
          ...restManualShareData,
          shareBillAmountList: newShareBillAmountList,
          shareShopAmountList: newShareShopAmountList,
        };
        if (startTime && endTime) {
          newManualShareData.timeRange = [
            dayjs(startTime, defaultDateFormat.time),
            dayjs(endTime, defaultDateFormat.time),
          ];
        } else {
          newManualShareData.timeRange = getDateTimeRangesMap().currentDay as [
            CommonDateType,
            CommonDateType,
          ];
        }

        const newShareConfigInfo: ShareConfigInfoFormValues = {
          ...restShareConfigInfo,
        };
        newShareConfigInfo.manualShareData =
          newManualShareData as ShareConfigInfoFormValues['manualShareData'];
        newShareConfigInfo.autoCondition =
          newAutoCondition as ShareConfigInfoFormValues['autoCondition'];
        const newValue = {
          billDateTime: dayjs(billDateTime),
          settlementTime: settlementTime
            ? dayjs(settlementTime, defaultDateFormat.day)
            : undefined,
          departmentIdList: departmentCascadeIdList,
          customer: customerId
            ? { label: customerName, value: customerId }
            : undefined,
          salesMan: salesManId
            ? { label: salesManName, value: salesManId }
            : undefined,
          settleAccount: settleAccountId
            ? { label: settleAccountName, value: settleAccountId }
            : undefined,
          settlement: settlementType
            ? { label: settlementTypeName, value: settlementType }
            : undefined,
          detailList: detailList?.map((item) => ({
            ...item,
            tempId: uuidv4(),
            amount: toNumber(item.amount),
            account: item.accountId
              ? { label: item.accountName || '', value: item.accountId }
              : undefined,
          })),
          shareConfigInfo: newShareConfigInfo,
          shopId:
            shopId && shopName ? { label: shopName, value: shopId } : undefined,
          ...rest,
        };
        if (restAutoCondition?.billTypeList) {
          const businessTypes = getBusinessDataByBillData(
            restAutoCondition.billTypeList,
            billTypeOptions,
            'businessTypes',
          );

          setBusinessTypes(businessTypes);
        }

        // 处理附件格式
        if (billAttachmentList && Array.isArray(billAttachmentList)) {
          newValue.billAttachmentList = billAttachmentList.map(
            (item, index) => ({
              uid: index + '',
              name: item.fileName,
              url: item.fileUrl,
              status: UploadStatus.Done,
              type: getFileTypeByNumber(item.fileType) || '',
            }),
          );
        }

        setInitialData(newValue);
      }
    }
  }, [
    id,
    billType,
    fetchResponse,
    setShowExpireTime,
    setBusinessTypes,
    setCustomerType,
  ]);

  useMount(() => {
    void fetchData();
  });

  useEffect(() => {
    initialData && form.resetFields();
  }, [form, initialData]);

  return {
    initialData,
    loading,
    onEchoBill: fetchData,
  };
};
