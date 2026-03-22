/***
 * 批量生成本地商品
 *
 */
import {
  Tooltip,
  Typography,
  Button,
  QuestionCircleOutlined,
  Modal,
  msgError,
  msgSuccess,
  Table,
  Flex,
  Space,
  msgWarn,
  GoodsImage,
  TypographyV2,
  type TableColumnType,
  type FixedType,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicBatchItemGenLocalGoods,
  type BasicItemMatchingDTO,
} from '@slt/services';
import { useState, type RefObject, useMemo } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import { authIdsMap } from '@/constants/authIds';

import { copyToClipboard } from '@slt/base-utils';

interface Props {
  tableRef: RefObject<BizTableRef<any>>;
  tableColumns: TableColumnType<BasicItemMatchingDTO>[];
  wrapClassName?: string;
}

// 失败数据类型定义 - 继承主表格数据结构并添加失败原因
interface FailedItem extends BasicItemMatchingDTO {
  index: number;
  failReason: string;
  shopLogoUrl?: string;
}

export const BatchGenLocalGoods = (props: Props) => {
  const { tableRef, wrapClassName = '' } = props;
  const [failedData, setFailedData] = useState<FailedItem[]>([]);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const { mutate: batchGenerate, isMutating } = useMutation(
    basicBatchItemGenLocalGoods,
  );

  const generateLocalTooltip = (
    <Flex vertical>
      <Typography.Text className="text-white">
        1、如果店铺商品规格编码在系统商品自有、自有组合、分销、分销组合中存在，则不会再生成本地商品。
      </Typography.Text>
      <Typography.Text className="text-white">
        2、如果店铺商品已经手动绑定了其它商品，则系统不会自动建立绑定关系。
      </Typography.Text>
      <Typography.Text className="text-white">
        3、如果店铺商品没有绑定商品，则在生成本地商品后会自动建立对应关系。
      </Typography.Text>
    </Flex>
  );

  // 显示失败数据弹窗
  const showFailedDataModal = (data: FailedItem[]) => {
    setFailedData(data.map((item, index) => ({ ...item, index: index + 1 })));
    setShowFailedModal(true);
  };

  // 处理批量生成本地商品
  const handleBatchGenerate = () => {
    try {
      // 获取当前表格选中的数据
      const selectedRows =
        tableRef.current?.getSelectedRows()?.selectedRows || [];
      if (selectedRows.length === 0) {
        msgWarn('请先勾选数据');
        return;
      }

      // 检查商品是否是同一个店铺的商品，根据shopId来，如果不是则提示
      const shopIds = [...new Set(selectedRows.map((row: any) => row.shopId))];
      if (shopIds.length > 1) {
        msgWarn('请选择单个店铺商品下的数据进行操作');
        return;
      }

      Modal.confirm({
        title: '是否确认批量生成本地商品？',
        onOk: async () => {
          const params = {
            platformItemIdList: selectedRows.map((row) => row.platformItemId),
            shopId: shopIds[0] as string,
          };

          const res = await batchGenerate(params);
          if (res.success && res.data?.length) {
            showFailedDataModal(res.data as FailedItem[]);
          } else {
            msgSuccess('批量生成本地商品成功');
            tableRef?.current?.reload();
          }
        },
      });
    } catch (error) {
      msgError('批量生成本地商品失败');
    }
  };

  // 复制店铺商品ID
  const copyShopItemIds = async () => {
    const ids = failedData?.map((item) => item.platformItemId).join('\n');
    await copyToClipboard(ids);
    msgSuccess('店铺商品ID已复制到剪贴板');
  };

  // 复制店铺商品编码
  const copyShopItemCodes = async () => {
    const codes = failedData?.map((item) => item.platformItemNo).join('\n');
    await copyToClipboard(codes);
    msgSuccess('店铺商品编码已复制到剪贴板');
  };

  // 失败数据表格列定义
  const failedColumns = useMemo((): TableColumnType<FailedItem>[] => {
    return [
      {
        title: '序号',
        dataIndex: 'index',
        key: 'index',
        width: 60,
        fixed: 'left' as FixedType,
      },
      {
        width: 'action',
        title: '店铺名称',
        dataIndex: 'shopName',
        key: 'shopName',
        render: (value, record) => {
          const { platformLogoUrl } = record;
          return (
            <Flex align="center">
              {platformLogoUrl ? (
                <GoodsImage
                  src={platformLogoUrl}
                  size="small"
                  wrapperClassName="mr-xxs"
                />
              ) : null}
              <TypographyV2.Text>{value}</TypographyV2.Text>
            </Flex>
          );
        },
      },
      {
        title: '店铺商品ID',
        dataIndex: 'platformItemId',
        key: 'platformItemId',
        width: 120,
      },
      {
        title: '店铺商品编码',
        dataIndex: 'platformItemNo',
        key: 'platformItemNo',
        width: 120,
      },
      {
        title: '店铺商品名称',
        dataIndex: 'platformItemName',
        key: 'platformItemName',
        width: 150,
      },
      {
        title: '店铺规格ID',
        dataIndex: 'platformSkuId',
        key: 'platformSkuId',
        width: 120,
      },
      {
        title: '店铺规格编码',
        dataIndex: 'platformSkuNo',
        key: 'platformSkuNo',
        width: 120,
      },
      {
        title: '店铺规格名称',
        dataIndex: 'platformSkuName',
        key: 'platformSkuName',
        width: 150,
      },
      {
        title: '生成本地商品失败原因',
        dataIndex: 'failReason',
        key: 'failReason',
        width: 200,
      },
    ];
  }, []);

  return (
    <>
      <Flex gap={8} onClick={handleBatchGenerate} className={wrapClassName}>
        <Typography.Text>批量生成本地商品</Typography.Text>
        <Typography.Text>
          <Tooltip title={() => generateLocalTooltip}>
            <QuestionCircleOutlined />
          </Tooltip>
        </Typography.Text>
      </Flex>

      {/* 失败数据弹窗 */}
      <Modal
        title="生成本地商品失败数据"
        type="edit"
        open={showFailedModal}
        onCancel={() => setShowFailedModal(false)}
        size="l"
        footer={() => (
          <Space>
            <Button onClick={() => setShowFailedModal(false)}>关闭</Button>
            <Button onClick={copyShopItemIds}>复制店铺商品ID</Button>
            <Button onClick={copyShopItemCodes}>复制店铺商品编码</Button>
          </Space>
        )}
      >
        <Flex vertical gap={16}>
          <Typography.Text>
            共 <span className="text-error-text">{failedData.length}</span>
            个规格生成失败，如果系统商品（自有、分销、自有组合、分销组合）规格编码已存在则不会生成。
          </Typography.Text>

          <Table
            id="failed-data-table"
            columns={failedColumns}
            dataSource={failedData}
            pagination={false}
            scroll={{ x: 1000, y: 400 }}
            size="small"
            rowKey="index"
          />
        </Flex>
      </Modal>
    </>
  );
};

export default BatchGenLocalGoods;
