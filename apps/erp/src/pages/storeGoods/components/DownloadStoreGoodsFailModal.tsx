import React, { useMemo } from 'react';
import { Flex, Typography, GoodsImage, Table } from '@slt/base-ui';
import type {
  StoreShopGoodsDownloadVo,
  StoreShopGoodsDownloadGeneralFailItem,
} from '@slt/services';
import { StoreGoodsDownloadType } from '@/constants/common';

/**
 * 店铺商品下载-生成本地商品失败数据查看模态框
 */
export const DownloadGoodsFailedDataModalContent: React.FC<
  StoreShopGoodsDownloadVo & {
    type: 'download' | 'genLocal';
    downloadTypeFront: StoreGoodsDownloadType;
  }
> = ({
  platformLogoUrl,
  shopName,
  generalSpuFailList,
  type,
  downItemFailList,
  downloadTypeFront,
}) => {
  const downloadColumns = useMemo(
    () => [
      {
        title: '序号',
        dataIndex: 'rowIndex',
        key: 'rowIndex',
        width: 50,
        ellipsis: true,
        render: (
          _: string,
          _record: StoreShopGoodsDownloadGeneralFailItem,
          index: number,
        ) => <Typography.Text>{index + 1}</Typography.Text>,
      },
      ...(downloadTypeFront === StoreGoodsDownloadType.按链接
        ? [
            {
              title: '店铺商品链接',
              dataIndex: 'platformItemUrl',
              key: 'platformItemUrl',
              width: 220,
              ellipsis: true,
            },
          ]
        : [
            {
              title: '店铺商品ID',
              dataIndex: 'platformItemId',
              key: 'platformItemId',
              width: 220,
              ellipsis: true,
            },
          ]),
      {
        title: '下载失败原因',
        dataIndex: 'failReason',
        key: 'failReason',
        width: 400,
        ellipsis: true,
      },
    ],
    [downloadTypeFront],
  );

  const columns = [
    {
      title: '序号',
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      width: 50,
      ellipsis: true,
      render: (
        _: string,
        _record: StoreShopGoodsDownloadGeneralFailItem,
        index: number,
      ) => <Typography.Text>{index + 1}</Typography.Text>,
    },
    {
      title: '店铺商品ID',
      dataIndex: 'platformItemId',
      key: 'platformItemId',
      width: 140,
      copyRow: true,
    },
    {
      title: '店铺商品编码',
      dataIndex: 'platformItemNo',
      key: 'platformItemNo',
      width: 150,
      ellipsis: true,
    },
    {
      title: '店铺商品名称',
      dataIndex: 'platformItemName',
      key: 'platformItemName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '店铺规格ID',
      dataIndex: 'platformSkuId',
      key: 'platformSkuId',
      width: 100,
      ellipsis: true,
    },
    {
      width: 120,
      title: '店铺规格编码',
      dataIndex: 'platformSkuNo',
      key: 'platformSkuNo',
      ellipsis: true,
    },
    {
      width: 120,
      title: '店铺规格名称',
      dataIndex: 'platformSkuName',
      key: 'platformSkuName',
      ellipsis: true,
    },
    {
      title: '生成本地商品失败原因',
      dataIndex: 'failReason',
      key: 'failReason',
      width: 100,
    },
  ];

  return (
    <Flex vertical gap={16} className="h-min-[300px] h-max-[500px] w-[750px]">
      {type === 'genLocal' ? (
        <Typography.Text type="secondary" className="align-center">
          <GoodsImage className="mr-xxs" size="small" src={platformLogoUrl} />
          <Typography.Text className="mx-xxs text-description">
            {shopName}
          </Typography.Text>
          共
          <span className="mx-xxs text-error-text">
            {generalSpuFailList?.length || 0}
          </span>
          个规格生成失败，如果系统商品（自有、分销、自有组合、分销组合）规格编码已存在则不会再生成
        </Typography.Text>
      ) : null}

      <Table
        id={
          type === 'genLocal'
            ? `systemGoodsFailedDataTable${downloadTypeFront}`
            : `systemGoodsDownloadFailedDataTable${downloadTypeFront}`
        }
        style={{ width: '100%' }}
        scroll={{ y: 360 }}
        key="platformItemId"
        columns={type === 'genLocal' ? columns : downloadColumns}
        dataSource={
          (type === 'download' ? downItemFailList : generalSpuFailList) || []
        }
        pagination={{ size: 'small' }}
      />
    </Flex>
  );
};
