import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  financeExpenseAndOtherIncomeBillGet,
  type ContrastRecordRespVO,
  type FinanceBillQueryOrderDTO,
  type QueryShopListDTO,
} from '@slt/services';
import { Form, msgWarn } from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import type { ShareInfoDetailProps } from './type';
import {
  AMOUNT_DECIMALS,
  BillBusinessType,
  BillTypeEnum,
  PLACEHOLDER,
} from '@slt/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import dayjs from 'dayjs';
import { ApportionTypeEnum } from '@/components/biz/baseBillDetail/BaseBillDetail.types';
import { useMutation } from '@slt/net-query';

export const useShareInfoDetail = (props: ShareInfoDetailProps) => {
  const { billId, billNo, refresh } = props;
  const {
    mutate: mutateFinanceExpenseAndOtherIncomeBillGet,
    isMutating: isLoading,
  } = useMutation(financeExpenseAndOtherIncomeBillGet);
  const { openTab } = useOpenTab();
  const [data, setData] = useState<FinanceBillQueryOrderDTO>();
  const [form] = Form.useForm();

  useEffect(() => {
    if (billId) {
      void mutateFinanceExpenseAndOtherIncomeBillGet({ id: billId }).then(
        (res) => {
          if (res.success) {
            setData(res.data);
          }
        },
      );
    }
  }, [billId, mutateFinanceExpenseAndOtherIncomeBillGet, refresh]);

  const [filteredDataSource, setFilteredDataSource] = useState<
    ContrastRecordRespVO[] | QueryShopListDTO[]
  >([]);
  const [inputVal, setInputVal] = useState('');

  // HACK：为什么不使用解构？因为每次组件重新渲染时，shareBillAmountList 和 shareShopAmountList 都会重新创建（因为它们来自解构赋值），
  // 就会导致dataSource重新计算，handleReset重新创建，从而触发重新渲染，导致组件重新渲染，从而触发重新计算dataSource，导致循环渲染。
  const { shareMode, shareType, autoCondition } = useMemo(() => {
    const { shareMode, shareType, autoCondition } = data?.shareConfigInfo || {};
    return { shareMode, shareType, autoCondition };
  }, [data?.shareConfigInfo]);

  const {
    billStartTime,
    billEndTime,
    shopInfoList,
    billTypeList,
    businessTypeList,
  } = useMemo(() => {
    const {
      billStartTime,
      billEndTime,
      shopInfoList,
      billTypeList,
      businessTypeList,
    } = autoCondition || {};
    return {
      billStartTime,
      billEndTime,
      shopInfoList,
      billTypeList,
      businessTypeList,
    };
  }, [autoCondition]);
  const isShop = shareType === ApportionTypeEnum.按店铺分摊;

  const dataSource = useMemo(() => {
    const { shareBillAmountList, shareShopAmountList } =
      data?.shareConfigInfo?.manualShareData || {};
    const newShareBillAmountList = shareBillAmountList?.map((item) => {
      const { categoryShareAmountList } = item;
      const apportionAmount = categoryShareAmountList
        ?.reduce((sum, item) => {
          return sum + Number(item?.shareAmount ?? 0);
        }, 0)
        .toFixed(AMOUNT_DECIMALS);

      return {
        ...item,
        apportionAmount,
      };
    });
    const newShareShopAmountList = shareShopAmountList?.map((item) => {
      const { categoryShareAmountList } = item;
      const apportionAmount = categoryShareAmountList
        ?.reduce((sum, item) => {
          return sum + Number(item?.shareAmount ?? 0);
        }, 0)
        .toFixed(AMOUNT_DECIMALS);

      return {
        ...item,
        apportionAmount,
      };
    });
    return shareType === ApportionTypeEnum.按单据分摊
      ? newShareBillAmountList || []
      : newShareShopAmountList || [];
  }, [shareType, data]);

  const timeRange = useMemo(() => {
    if (billStartTime && billEndTime) {
      const startTime = dayjs(billStartTime).format(defaultDateFormat.day);
      const endTime = dayjs(billEndTime).format(defaultDateFormat.day);
      return `${startTime} ~ ${endTime}`;
    }
    return PLACEHOLDER;
  }, [billStartTime, billEndTime]);

  const shopNames = useMemo(() => {
    return (
      shopInfoList?.map((item) => item?.shopName ?? '').join('，') ||
      PLACEHOLDER
    );
  }, [shopInfoList]);

  const billTypeListNames = useMemo(() => {
    return (
      billTypeList
        ?.map((item) => {
          const key = Object.keys(BillTypeEnum).find(
            (k) => BillTypeEnum[k as keyof typeof BillTypeEnum] === item,
          );
          return key || PLACEHOLDER;
        })
        .join('，') || PLACEHOLDER
    );
  }, [billTypeList]);

  const businessTypeListNames = useMemo(() => {
    return (
      businessTypeList
        ?.map((item) => {
          const key = Object.keys(BillBusinessType).find(
            (k) =>
              BillBusinessType[k as keyof typeof BillBusinessType] === item,
          );
          return key || PLACEHOLDER;
        })
        .join('，') || PLACEHOLDER
    );
  }, [businessTypeList]);

  // const getSearchBillNoList = useCallback(
  //   (no?: string) => {
  //     if (no) {
  //       setInputVal(no);
  //       const newList = dataSource?.filter((item) => {
  //         const { billNo = '' } = item;
  //         return billNo?.toLowerCase().includes(no.toLowerCase());
  //       });
  //       setFilteredDataSource(newList);
  //     }
  //   },
  //   [dataSource],
  // );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputVal(e.target.value);
    },
    [],
  );

  const handleQuery = useCallback(() => {
    if (!billId) {
      msgWarn('请先选择订单');
      return;
    }

    const key = isShop ? 'shopName' : 'billNo';
    const newList = dataSource?.filter((item) => {
      const value = item?.[key as keyof typeof item] as string;
      return value?.toLowerCase().includes(inputVal.toLowerCase());
    });
    setFilteredDataSource(newList);
  }, [billId, dataSource, inputVal, isShop]);

  const handleReset = useCallback(() => {
    setInputVal('');
    setFilteredDataSource(dataSource);
  }, [dataSource]);

  useEffect(() => {
    handleReset();
  }, [handleReset]);

  const handleToSaleDetailStatistics = () => {
    openTab(routerMap.saleDetailStatistics.route, {
      tabSearch: {
        expenseBillNoList: [billNo],
        timeRange: undefined,
        billDateTimeStart: undefined,
        billDateTimeEnd: undefined,
      },
    });
  };

  useEffect(() => {
    form.setFieldsValue({
      timeRange,
      shopName: shopNames,
      billTypeDesc: billTypeListNames,
      businessTypeDesc: businessTypeListNames,
    });
  }, [form, shopNames, billTypeListNames, businessTypeListNames, timeRange]);

  return {
    isLoading,
    inputVal,
    filteredDataSource,
    shareType,
    shareMode,
    timeRange,
    shopNames,
    billTypeListNames,
    businessTypeListNames,
    form,
    onInputChange,
    handleQuery,
    handleReset,
    handleToSaleDetailStatistics,
  };
};
