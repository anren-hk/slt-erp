import { useCallback, useState } from 'react';
import { Form, msgSuccess, msgWarn } from '@slt/base-ui';
import {
  basicQueryShopList,
  omsMallOrderAsyncManualOrderDownload,
  type OmsMallOrderAsyncManualOrderDownloadParams,
  type QueryShopListDTO,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { formatDateAndTime } from '@slt/base-utils';
import { DownloadOrderType } from './constants';
import type { DownloadOrderModalProps, FormValues } from './types';
import { ShopAuthStatus } from '@/components/biz';
import type { PlatformTypeEnum } from '@slt/utils';

export const useDownloadOrderModal = (props: DownloadOrderModalProps) => {
  const { type } = props;
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<DownloadOrderType>(
    DownloadOrderType.Time,
  );
  const [shopList, setShopList] = useState<QueryShopListDTO[]>([]);
  const [searchKey, setSearchKey] = useState('');
  const [selectedShop, setSelectedShop] = useState<string | null>(null);
  const [platformNoList, setPlatformNoList] = useState<string[]>([]);

  const [form] = Form.useForm<FormValues>();

  const { mutate: download, isMutating } = useMutation(
    omsMallOrderAsyncManualOrderDownload,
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
    if (!selectedShop) {
      msgWarn('请选择店铺');
      return;
    }

    const { dyOrderType, orderDownload, kttDownloadType } =
      await form.validateFields();

    const params: OmsMallOrderAsyncManualOrderDownloadParams = {
      orderDownloadType: +activeTab,
      shopIdList: [selectedShop],
      kttDownloadType,
      dyOrderType,
    };

    switch (activeTab) {
      case DownloadOrderType.Time: {
        try {
          const [startDate, endDate] = orderDownload || [];
          const durationInDays = endDate?.diff(startDate, 'day');
          if (durationInDays && durationInDays > 30) {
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
          msgWarn('请输入外部平台单号');
          return;
        }

        params.extOriginalIdList = platformNoList;
        break;
      }
    }

    const res = await download(params);
    if (res.success) {
      msgSuccess('下载成功');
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

  const checkSelectedPlatform = useCallback(
    (platformType: PlatformTypeEnum) =>
      shopList.find(
        (item) =>
          item.id === selectedShop && item?.platformType === platformType,
      ),
    [selectedShop, shopList],
  );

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
    checkSelectedPlatform,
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
