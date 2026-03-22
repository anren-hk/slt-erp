import { printToolInfo } from '@/constants/print';
import { routerMap } from '@/router/routerMap';
import {
  Flex,
  Image,
  Modal,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  componentDownloadBg,
  productSelectionMarketBg,
  yuntiOfficialWebsite,
} from '@slt/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';

const columns: TableColumnType<CommonRecord>[] = [
  {
    dataIndex: 'rowIndex',
    key: 'rowIndex',
    width: 150,
    render: (_, record, index) => {
      return record.rowIndex ? record.rowIndex : index + 1;
    },
  },
  {
    title: '平台名称',
    key: 'channelName',
    width: '30%',
  },
  {
    title: '操作',
    key: 'operate',
    render: (_, record) => {
      return (
        <Typography.Link
          onClick={() => {
            const link = document.createElement('a');
            link.href = record.downloadUrl;
            // link.download = 'vant-library.zip';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }}
        >
          下载
        </Typography.Link>
      );
    },
  },
];

export const MoreContent = () => {
  const [visible, setVisible] = useState(false);
  const [dataSource, setDataSource] = useState<CommonRecord[]>([]);

  useEffect(() => {
    const platformPrintInfoArray = Object.entries(printToolInfo).map(
      ([key, value]) => ({
        channelCode: key,
        channelName: value.name,
        webSocketUrl: value.webSocketUrl,
        downloadUrl: value.downloadUrl,
      }),
    ); //淘宝和天猫都使用菜鸟组件

    setDataSource(platformPrintInfoArray);
  }, []);

  const handleOpenOfficialWebsite = useCallback(() => {
    window.open('https://www.yunti.ren/');
  }, []);

  const handleOpenMarket = useCallback(() => {
    window.open(routerMap.marketHome.route);
  }, []);

  const handleOpenDownloadModal = useCallback(() => {
    setVisible(true);
  }, []);

  const contentArr = useMemo(
    () => [
      { src: yuntiOfficialWebsite, onClick: handleOpenOfficialWebsite },
      { src: productSelectionMarketBg, onClick: handleOpenMarket },
      { src: componentDownloadBg, onClick: handleOpenDownloadModal },
    ],
    [handleOpenDownloadModal, handleOpenMarket, handleOpenOfficialWebsite],
  );

  return (
    <>
      <Flex vertical gap={8}>
        <Typography.Title level={4}>更多内容</Typography.Title>
        <Flex gap={16} align="center">
          {contentArr.map((r, i) => (
            <Image
              key={i}
              className="flex-1 cursor-pointer"
              src={r.src}
              preview={false}
              onClick={r.onClick}
            />
          ))}
        </Flex>
      </Flex>
      <Modal
        type="view"
        size="m"
        title="打印组件下载"
        open={visible}
        destroyOnClose
        footer={false}
        onCancel={() => setVisible(false)}
      >
        <Table
          columnsSetting
          className="mt-[16px]"
          rowKey="id"
          id="id"
          columns={columns}
          dataSource={dataSource}
          pagination={false}
        />
      </Modal>
    </>
  );
};
