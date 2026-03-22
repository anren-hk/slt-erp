import { AddShopModal } from '@/components/biz/addShopModal/AddShopModal';
import {
  BasicShopType,
  ShopAuthStatus,
} from '@/components/biz/addShopModal/constants';
import { authIdsMap } from '@/constants/authIds';
import { useAsyncPolling } from '@/hooks/useCreatePolling';
import { useShopList } from '@/hooks/useShopList';
import {
  Button,
  Empty,
  Flex,
  Form,
  Image,
  Input,
  Modal,
  msgWarn,
  PlusOutlined,
  Radio,
  RangePicker,
  Space,
  Typography,
} from '@slt/base-ui';
import { defaultDateFormat } from '@slt/base-utils';
import { useQuery } from '@slt/net-query';
import {
  basicQueryShopList,
  type BasicQueryShopListParams,
  type QueryShopListDTO,
  type StockPlatformBillHandleDownloadParams,
} from '@slt/services';
import { TaskManagementType } from '@slt/utils';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  platformBillSubType,
  PlatformBillType,
  shopPlatformTypes,
} from '../constants';
import { usePlatformBillContext } from './context/PlatformBillContext';

const taskCodeMap = {
  [PlatformBillType.淘系账单]: TaskManagementType.按时间下载支付宝账单,
  [PlatformBillType.京东账单]: TaskManagementType.按时间下载京东账单,
  [PlatformBillType.拼多多账单]: TaskManagementType.按时间下载拼多多账单,
  [PlatformBillType.抖音账单]: TaskManagementType.按时间下载抖音账单,
  [PlatformBillType.快手账单]: TaskManagementType.按时间下载快手账单,
  [PlatformBillType.微信小店账单]: TaskManagementType.按时间下载微信小店账单,
};

export const ManuallyDownloadBillsModal = () => {
  const { platformType, platformSubType } = usePlatformBillContext();
  const [searchKey, setSearchKey] = useState('');
  const [form] = Form.useForm<{
    shopId: string;
    downTime: [Dayjs, Dayjs];
  }>();
  const { shopTypeList } = useShopList();

  const { handleCreatePolling } = useAsyncPolling();

  // 根据 platformType 自动获取对应的平台类型参数
  const shopListParams = useMemo<BasicQueryShopListParams>(() => {
    const platformTypes = shopPlatformTypes[platformType];
    return {
      enable: 1, // 启用的店铺
      extStatus: ShopAuthStatus.Authorized,
      page: 1,
      pageSize: 999,
      shopName: searchKey?.trim(),
      ...(platformTypes ? { platformTypes } : {}),
    };
  }, [platformType, searchKey]);

  const { data: shopData, reload: reloadShopData } = useQuery(
    basicQueryShopList(shopListParams),
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchKey(e.target.value);
  };

  const filteredShopList = useMemo(() => {
    return shopData?.list?.filter((item) => item.shopName?.includes(searchKey));
  }, [shopData, searchKey]);

  const handleOk = async (close: () => void) => {
    const values = await form.validateFields();
    const { shopId, downTime } = values;
    const [startTime, endTime] = downTime || [];
    const params: StockPlatformBillHandleDownloadParams = {
      type: platformType,
      subType: platformSubType,
      shopId,
      startTime: startTime?.format(defaultDateFormat.startTime),
      endTime: endTime?.format(defaultDateFormat.lastTime),
    };

    // 快手安心钱包仅支持最新下载到上一日的账单
    if (
      platformType === PlatformBillType.快手账单 &&
      platformSubType === platformBillSubType.快手安心钱包
    ) {
      const yesterdayEndTime = dayjs()
        .subtract(1, 'day')
        .format(defaultDateFormat.lastTime);
      if (
        startTime?.isAfter(yesterdayEndTime) &&
        endTime?.isAfter(yesterdayEndTime)
      ) {
        msgWarn('快手安心钱包账单仅支持最新下载到上一日的账单，请重新选择时间');
        return;
      }

      if (endTime?.isAfter(yesterdayEndTime)) {
        params.endTime = yesterdayEndTime;
      }
    }

    try {
      await handleCreatePolling({
        taskCode: taskCodeMap[platformType as keyof typeof taskCodeMap],
        condition: params,
        isOpenStart: true,
      });

      handleCancel();
      // 关闭弹窗
      close();
    } catch {
      // 错误已被全局处理
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setSearchKey('');
  };

  return (
    <Modal
      title="手动下载账单"
      type="edit"
      size="m"
      trigger={
        <Button authId={authIdsMap.platformOriginalBill.manualDownloadBill}>
          手动下载账单
        </Button>
      }
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <Form layout="vertical" enableUnsavedWarning={false} form={form}>
        <Flex gap={16}>
          <Flex
            vertical
            gap={8}
            flex={2}
            className="relative h-[30vh] overflow-y-auto rounded-sm bg-fill-quaternary px-sm py-xs"
          >
            <AddShopModal
              authId="172"
              triggerButtonProps={{ type: 'primary' }}
              basicShopType={BasicShopType.SimpleShop}
              shopTypeList={shopTypeList}
              onReload={reloadShopData}
              trigger={(onClick) => (
                <Typography.Link
                  className="absolute right-[12px] top-[8px] z-10 inline-flex cursor-pointer gap-[4px]"
                  onClick={onClick}
                >
                  <PlusOutlined />
                  新增店铺
                </Typography.Link>
              )}
            />
            <Form.Item
              label="选择店铺"
              name="shopId"
              rules={[{ required: true, message: '请选择店铺' }]}
            >
              <ShopSelect
                searchKey={searchKey}
                shopList={filteredShopList}
                handleSearchChange={handleSearchChange}
              />
            </Form.Item>
          </Flex>
          <Flex
            vertical
            flex={3}
            className="rounded-sm bg-fill-quaternary px-sm py-xs"
          >
            <Form.Item
              label="时间范围"
              name="downTime"
              rules={[{ required: true, message: '请选择时间范围' }]}
            >
              <RangePicker minDate={dayjs('1990')} allowClear={false} />
            </Form.Item>
          </Flex>
        </Flex>
      </Form>
    </Modal>
  );
};

function ShopSelect({
  value,
  searchKey,
  shopList,
  onChange,
  handleSearchChange,
}: {
  value?: string;
  searchKey: string;
  shopList?: QueryShopListDTO[];
  onChange?: (value: string) => void;
  handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <Flex vertical>
      <Input
        placeholder="请输入店铺名称搜索"
        value={searchKey}
        onChange={handleSearchChange}
      />
      <Flex className="h-[190px] w-full overflow-y-auto pt-[8px]">
        {shopList?.length ? (
          <Radio.Group
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
          >
            <Space direction="vertical">
              {shopList?.map((item) => (
                <Radio key={item.id} value={item.id}>
                  <Flex gap={4} align="center">
                    <Image
                      src={item.platformLogoUrl}
                      className="!h-md !w-md rounded-full"
                      preview={false}
                    />
                    <Typography.Text ellipsis>{item.shopName}</Typography.Text>
                  </Flex>
                </Radio>
              ))}
            </Space>
          </Radio.Group>
        ) : (
          <Flex justify="center" align="center" className="h-full w-full">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
