import { useCallback, useMemo } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Empty,
  Flex,
  Form,
  Image,
  Input,
  Modal,
  Radio,
  RangePicker,
  Space,
  Tabs,
  Typography,
} from '@slt/base-ui';
import type { QueryShopListDTO } from '@slt/services';
import { downloadOrderItems, DownloadOrderType } from './constants';
import { useDownloadOrderModal } from './useDownloadOrderModal';
import type { DownloadOrderModalProps } from './types';
import { kttDownloadTypeOptions } from '@/constants/order';
import { PlatformTypeEnum } from '@slt/utils';

const MAX_ID_COUNT = 200;
const idPlaceholder = `请输入线上交易单号（一行一个，最多${MAX_ID_COUNT}个）,
多个线上交易单号换行输入，例如
647649376257
648045989743`;

export const DownloadOrderModal = (props: DownloadOrderModalProps) => {
  const {
    authId,
    type,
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
    handleTabChange,
    handleSearch,
    showModal,
    handleOk,
    handleCancel,
  } = useDownloadOrderModal(props);

  const renderTimeArea = (
    <Form.Item
      required
      label="时间范围"
      name="orderDownload"
      initialValue={[dayjs().subtract(3, 'day').startOf('day'), dayjs()]}
    >
      <RangePicker showTime allowClear={false} />
    </Form.Item>
  );

  const renderPlatformNoArea = (
    <Input.TextArea
      className="min-h-[120px] flex-1 !resize-none"
      placeholder={idPlaceholder}
      value={platformNoList.join('\n')}
      onChange={(e) => setPlatformNoList(e.target.value.split('\n'))}
    />
  );

  const renderShopItemNode = useCallback((item: QueryShopListDTO) => {
    return (
      <Flex gap={4} align="center">
        <Image
          src={item.platformLogoUrl}
          className="!h-md !w-md rounded-full"
          preview={false}
        />
        <Typography.Text ellipsis>{item.shopName}</Typography.Text>
      </Flex>
    );
  }, []);

  const renderShopListNode = useCallback(() => {
    if (shopList?.length) {
      return (
        <Radio.Group
          value={selectedShop}
          onChange={(e) => setSelectedShop(e.target.value)}
        >
          <Space direction="vertical">
            {shopList.map((item) => (
              <Radio key={item.id} value={item.id}>
                {renderShopItemNode(item)}
              </Radio>
            ))}
          </Space>
        </Radio.Group>
      );
    } else {
      <Flex justify="center" align="center" className="h-full w-full">
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </Flex>;
    }
  }, [renderShopItemNode, selectedShop, setSelectedShop, shopList]);

  const dyOrderTypeOptions = useMemo(
    () => [
      {
        label: '小店普通订单',
        value: 1,
      },
      {
        label: '厂家代发订单',
        value: 2,
        disabled: activeTab === DownloadOrderType.PlatformNo,
      },
    ],
    [activeTab],
  );

  return (
    <>
      {type === 'originOrder' ? (
        <Button type="primary" onClick={showModal} authId={authId}>
          手动下载订单
        </Button>
      ) : (
        <Typography.Link onClick={showModal} authId={authId}>
          手动下载订单
        </Typography.Link>
      )}
      <Modal
        type="edit"
        size="m"
        title="手动下载订单"
        destroyOnClose
        open={visible}
        confirmLoading={isMutating}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Flex vertical>
          <Tabs
            items={downloadOrderItems}
            activeKey={activeTab}
            onChange={handleTabChange}
          />
          <Flex gap={16}>
            <Flex
              vertical
              gap={8}
              flex={2}
              className="h-[30vh] overflow-y-auto rounded-sm bg-fill-quaternary px-sm py-xs"
            >
              <Flex gap={8}>
                <Input
                  placeholder="请输入店铺名称"
                  value={searchKey}
                  onChange={(e) => setSearchKey(e.target.value)}
                />
                <Button type="primary" onClick={handleSearch}>
                  搜索
                </Button>
              </Flex>
              <Flex>{renderShopListNode()}</Flex>
            </Flex>
            <Flex
              vertical
              flex={3}
              className="rounded-sm bg-fill-quaternary px-sm py-xs"
            >
              <Form
                layout="vertical"
                enableUnsavedWarning={false}
                form={form}
                className="flex h-full flex-col"
              >
                {activeTab === DownloadOrderType.Time ? renderTimeArea : null}
                {activeTab === DownloadOrderType.PlatformNo
                  ? renderPlatformNoArea
                  : null}
                {checkSelectedPlatform(PlatformTypeEnum['快团团']) ? (
                  <Form.Item
                    required
                    label="平台业务类型"
                    name="kttDownloadType"
                    initialValue={1}
                    className="mb-0 pt-xs"
                  >
                    <Radio.Group options={kttDownloadTypeOptions} />
                  </Form.Item>
                ) : null}
                {checkSelectedPlatform(PlatformTypeEnum['抖音']) ? (
                  <Form.Item
                    required
                    label="订单类型"
                    name="dyOrderType"
                    initialValue={1}
                  >
                    <Radio.Group options={dyOrderTypeOptions} />
                  </Form.Item>
                ) : null}
              </Form>
            </Flex>
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
