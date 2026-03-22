import {
  AntdTable,
  Flex,
  Modal,
  modalWidthBySizeType,
  Typography,
} from '@slt/base-ui';
import { getValidatedValue } from '@slt/base-utils';
import type { InventoryOpeningUpdateFailVO } from '@slt/services';

/** 更新结果返回 */
export const showUpdateResult = (p: {
  data: Array<InventoryOpeningUpdateFailVO> | undefined;
  onOk: () => void;
}) => {
  const { data, onOk } = p;

  Modal.info({
    title: '提示',
    width: modalWidthBySizeType.xl,
    content: (
      <Flex vertical gap={16}>
        <Typography.Text type="secondary">
          以下规格期初库存修改失败，系统未开启负库存，修改后的期初导致当前规格实际库存为负数
        </Typography.Text>

        <div className="flex-1">
          <AntdTable
            id="1737367146"
            columns={[
              {
                title: '规格编码',
                dataIndex: 'goodsSkuNo',
                width: 'middleTime',
                render: (goodsSkuNo) => getValidatedValue(goodsSkuNo),
              },
              {
                title: '规格名称',
                dataIndex: 'goodsSkuName',
                width: 'middleTime',
                render: (goodsSkuName) => getValidatedValue(goodsSkuName),
              },
              {
                title: '仓库编码',
                dataIndex: 'warehouseNo',
                width: 'middleTime',
                render: (warehouseNo) => getValidatedValue(warehouseNo),
              },
              {
                title: '仓库名称',
                dataIndex: 'warehouseName',
                width: 'middleTime',
                render: (warehouseName) => getValidatedValue(warehouseName),
              },
              {
                title: '建议',
                dataIndex: 'advice',
                width: 'action',
                render: (advice) => getValidatedValue(advice),
              },
            ]}
            dataSource={data}
            scroll={{ y: '450px' }}
            pagination={false}
            size="small"
          />
        </div>
      </Flex>
    ),
    onOk,
  });
};
