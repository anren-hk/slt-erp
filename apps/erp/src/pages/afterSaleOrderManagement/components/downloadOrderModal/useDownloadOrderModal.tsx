import { useCallback, useMemo, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import {
  basicQueryShopList,
  omsAfterSalesBillManualDownload,
  type OmsMallOrderAsyncManualOrderDownloadParams,
  type QueryShopListDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { formatDateAndTime } from '@slt/base-utils';
import { DownloadOrderType } from './constants';
import type { DownloadOrderModalProps } from './types';
import { ShopAuthStatus } from '@/components/biz';
import type { Dayjs } from 'dayjs';
import { PlatformTypeEnum } from '@slt/utils';

export const useDownloadOrderModal = (props: DownloadOrderModalProps) => {
  const { reload } = props;
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<DownloadOrderType>(
    DownloadOrderType.Time,
  );
  const [shopList, setShopList] = useState<QueryShopListDTO[]>([]);
  const [searchKey, setSearchKey] = useState('');
  const [selectedShop, setSelectedShop] = useState<string | string[] | null>(
    null,
  );
  const [platformNoList, setPlatformNoList] = useState<string[]>([]);

  const [form] = Form.useForm<{
    orderDownload?: [Dayjs, Dayjs];
    kttDownloadType: number;
  }>();

  const { mutate: download, isMutating } = useMutation(
    omsAfterSalesBillManualDownload,
  );
  const { mutate: queryShopList } = useMutation(basicQueryShopList);

  const getShopList = useCallback(
    async (shopName?: string) => {
      const res = await queryShopList({
        page: 1,
        pageSize: 999,
        extStatus: ShopAuthStatus.Authorized,
        shopName,
      });
      if (res.success && res.data) {
        const { list } = res.data;
        setShopList(list);
      }
    },
    [queryShopList],
  );

  const showModal = () => {
    setVisible(true);
    void getShopList();
  };

  const handleCancel = () => {
    setActiveTab(DownloadOrderType.Time);
    setSearchKey('');
    setSelectedShop(null);
    setPlatformNoList([]);
    setVisible(false);
    form.resetFields();
  };

  const handleOk = async () => {
    if (!selectedShop?.length) {
      msgWarn('请选择店铺');
      return;
    }

    const shopIdList = (
      activeTab === DownloadOrderType.Time ? selectedShop : [selectedShop]
    ) as string[];
    const { orderDownload, kttDownloadType } = await form.validateFields();

    const params: OmsMallOrderAsyncManualOrderDownloadParams = {
      orderDownloadType: +activeTab,
      shopIdList,
      kttDownloadType,
    };

    switch (activeTab) {
      case DownloadOrderType.Time: {
        try {
          const [startDate, endDate] = orderDownload || [];
          const durationInDays = endDate.diff(startDate, 'day');
          if (durationInDays > 30) {
            msgWarn('时间范围跨度不能大于30天');
            return;
          }

          params.orderDownloadStart = formatDateAndTime(startDate);
          params.orderDownloadEnd = formatDateAndTime(endDate);
        } catch (error) {
          //
        }

        break;
      }
      case DownloadOrderType.PlatformNo: {
        if (!platformNoList.length) {
          msgWarn('请输入线上售后单号/线上交易单号');
          return;
        }

        params.extOriginalIdList = platformNoList;
        break;
      }
    }

    const res = await download(params);
    if (res.success) {
      msgSuccess('下载成功');
      reload?.();
      handleCancel();
    }
  };

  const handleTabChange = (key: string) => {
    setActiveTab(key as DownloadOrderType);
    setSelectedShop(null);
    setPlatformNoList([]);
    form.resetFields();
  };

  const handleSearch = () => {
    void getShopList(searchKey);
  };

  /**仅快团团平台才有平台业务类型 */
  const showKttDownloadType = useMemo(() => {
    const shopIdList = (
      activeTab === DownloadOrderType.Time ? selectedShop : [selectedShop]
    ) as string[];
    return shopIdList?.some((shopId) => {
      const result = shopList.find((item) => item.id === shopId);
      return result?.platformType === PlatformTypeEnum['快团团'];
    });
  }, [activeTab, selectedShop, shopList]);

  return {
    ...props,
    visible,
    form,
    activeTab,
    shopList,
    searchKey,
    selectedShop,
    platformNoList,
    isMutating,
    showKttDownloadType,
    setPlatformNoList,
    setSearchKey,
    setSelectedShop,
    handleSearch,
    handleTabChange,
    showModal,
    handleOk,
    handleCancel,
  };
};
