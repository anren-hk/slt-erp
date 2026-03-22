import { Flex, Modal, msgWarn, Table, Typography } from '@slt/base-ui';
import { net } from '@slt/net';
import { basicGoodsSpuDetailById, type DistributionSku } from '@slt/services';
import { useRequest } from 'ahooks';
import { useMemo, useState } from 'react';
import { useGoodsStoreInfoContext } from '../context';
import { isNil } from 'lodash-es';

interface Props {
  goodsId?: string;
  defaultSelectedKeys?: string[];
  trigger: React.ReactNode;
  onSuccess: (data: DistributionSku[]) => void;
}

export const GoodsSelect = ({
  goodsId,
  trigger,
  defaultSelectedKeys,
  onSuccess,
}: Props) => {
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const { platformInfo } = useGoodsStoreInfoContext();

  const skuMap: Record<string, string> = useMemo(() => {
    const { distributionSku } = platformInfo || {};

    if (distributionSku?.length) {
      return (distributionSku as any[]).reduce(
        (prev, value) => {
          return {
            ...prev,
            [value.distributionSkuCode]: value.id,
          };
        },
        {} as Record<string, string>,
      );
    }

    return {} as Record<string, string>;
  }, [platformInfo]);

  const {
    data: goodsInfo,
    loading: isGoodsInfoLoading,
    runAsync: reload,
  } = useRequest(
    () => net.fetch(basicGoodsSpuDetailById({ goodsId: goodsId || '' }, true)),
    {
      manual: true,
    },
  );

  const dataSource: any[] = useMemo(() => {
    if (!goodsInfo?.data) {
      return [];
    }

    return goodsInfo.data.skuInfoList?.map((item: any) => ({
      goodsName: goodsInfo.data?.goodsName,
      goodsNo: goodsInfo.data?.goodsNo,
      isbn: goodsInfo.data?.isbn,
      goodsSkuNo: item.goodsSkuNo,
      goodsSkuName: item.goodsSkuName,
      supplierStock: item.supplierStock || 0,
      standardPrice: isNil(item.standardPrice)
        ? undefined
        : Number(item.standardPrice).toFixed(2),
      weight: item.weight,
      lowestPrice: item.lowestPrice,
      imageUrl: item?.specPicUrlList?.[0]?.url,
      purchasePrice: item.purchasePrice,
    }));
  }, [goodsInfo?.data]);

  const handleBeforeTrigger = () => {
    reload();

    setSelectedKeys(defaultSelectedKeys ?? []);

    return true;
  };

  const handleOk = (cb: () => void) => {
    const list: DistributionSku[] = dataSource
      .filter((item) =>
        selectedKeys
          .filter((key) => !defaultSelectedKeys?.includes(key))
          .includes(item.goodsSkuNo),
      )
      .map((item) => {
        return {
          id: skuMap[item.goodsSkuNo],
          distributionSkuCode: item.goodsSkuNo,
          distributionSkuName: item.goodsSkuName,
          weight: item.weight,
          lowestPrice: item.lowestPrice,
          standardPrice: item.standardPrice,
          imageUrl: item.imageUrl,
          stock: item.supplierStock,
          costPrice: item.purchasePrice,
        };
      });

    onSuccess(list);

    cb();
  };

  return (
    <Modal
      type="edit"
      title="规格选择"
      size="xl"
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
    >
      <Flex vertical gap={8}>
        <Typography.Text type="secondary">
          说明：添加规格，仅支持选择关联的分销商品中的规格
        </Typography.Text>
        <Table
          id="goods-select-table_1742540063208"
          columns={[
            {
              title: '规格名称',
              key: 'goodsSkuName',
            },
            {
              title: '规格编码',
              key: 'goodsSkuNo',
            },
            {
              title: '商品名称',
              key: 'goodsName',
            },
            {
              title: '商品编码',
              key: 'goodsNo',
            },
            {
              title: '库存',
              key: 'supplierStock',
            },
            {
              title: '标准售价',
              key: 'standardPrice',
            },
            {
              title: 'ISBN',
              key: 'isbn',
            },
          ]}
          rowKey="goodsSkuNo"
          dataSource={dataSource}
          loading={isGoodsInfoLoading}
          pagination={false}
          columnsSetting={false}
          resizableHeader={false}
          rowSelection={{
            type: 'checkbox',
            selectedRowKeys: selectedKeys,
            getCheckboxProps: (record: any) => ({
              disabled: defaultSelectedKeys?.includes(record.goodsSkuNo),
            }),
            onChange: (selectedRowKeys) => {
              setSelectedKeys(selectedRowKeys as string[]);
            },
          }}
          scroll={{
            y: 300,
          }}
        />
      </Flex>
    </Modal>
  );
};
