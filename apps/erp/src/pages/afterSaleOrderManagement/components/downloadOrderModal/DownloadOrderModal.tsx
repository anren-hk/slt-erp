import { useCallback } from 'react';
import dayjs from 'dayjs';
import {
  Button,
  Checkbox,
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

const MAX_ID_COUNT = 200;
const idPlaceholder = `
多个线上售后单号/线上交易单号换行输入，例如
647649376257
648045989743`;

export const DownloadOrderModal = (props: DownloadOrderModalProps) => {
  const {
    type,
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
    handleTabChange,
    handleSearch,
    showModal,
    handleOk,
    handleCancel,
    title,
    authId,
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
    <Flex vertical className="h-full" gap={8}>
      <Typography.Text>
        请输入线上售后单号/线上交易单号（
        <Typography.Text className="text-warning">
          一行一个，最多{MAX_ID_COUNT}
          个，如线上售后单号下载不成功，请尝试使用线上交易单号下载
        </Typography.Text>
        ）
      </Typography.Text>
      <Input.TextArea
        className="!min-h-[120px] flex-1 !resize-none"
        placeholder={idPlaceholder}
        value={platformNoList.join('\n')}
        onChange={(e) => setPlatformNoList(e.target.value.split('\n'))}
      />
    </Flex>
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
      return activeTab === DownloadOrderType.Time ? (
        <Checkbox.Group
          value={selectedShop as string[]}
          onChange={setSelectedShop}
        >
          <Space direction="vertical">
            {shopList.map((item) => (
              <Checkbox key={item.id} value={item.id}>
                {renderShopItemNode(item)}
              </Checkbox>
            ))}
          </Space>
        </Checkbox.Group>
      ) : (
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
  }, [activeTab, renderShopItemNode, selectedShop, setSelectedShop, shopList]);

  return (
    <>
      <Typography.Link authId={authId} onClick={showModal}>
        {title || '手动下载售后单'}
      </Typography.Link>
      <Modal
        type="edit"
        size="m"
        title={title || '手动下载售后单'}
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
                {showKttDownloadType ? (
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
              </Form>
            </Flex>
          </Flex>
        </Flex>
      </Modal>
    </>
  );
};
