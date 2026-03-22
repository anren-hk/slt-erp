import { errorcodeWhiteList } from '@/constants/common';
import {
  Modal,
  msgError,
  Table,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionCheckGoodsSpuNoIsRepeat,
  type DistributionDetailDTO,
} from '@slt/services';
import { DistributionTypeEnum } from '@slt/utils';
import { useState } from 'react';
import { getGoodsTypeText } from './utils';

interface Props {
  data: DistributionDetailDTO[];
  trigger: JSX.Element;
  onApply?: (data: DistributionDetailDTO) => void;
}

export const GoodsMatchModal = (props: Props) => {
  const { data, trigger, onApply } = props;

  const [selectedData, setSelectedData] = useState<DistributionDetailDTO>();

  const columns: TableColumnType<DistributionDetailDTO>[] = [
    {
      key: 'rowIndex',
      title: '序号',
      width: 40,
      render: (_, _record, index) => {
        return index + 1;
      },
    },
    {
      key: 'distributionType',
      title: '来源',
      width: 100,
      render: (_, record) => {
        return getGoodsTypeText(record.type, record.distributionType);
      },
    },
    {
      key: 'distributionSpuCode',
      width: 160,
      title: '商品编码',
    },
    {
      key: 'distributionSpuName',
      width: 160,
      title: '商品名称',
    },
    {
      key: 'supplierName',
      title: '供应商',
    },
    {
      key: 'sync',
      title: '是否同步',
      width: 100,
      render: () => {
        return <Typography.Text className="text-red-6">未同步</Typography.Text>;
      },
    },
  ];

  const { mutate: checkGoodsSpuNoIsRepeat } = useMutation(
    basicDistributionCheckGoodsSpuNoIsRepeat,
  );

  const handleOk = async (cb: () => void) => {
    if (selectedData) {
      const { success, code, message } = await checkGoodsSpuNoIsRepeat({
        distributionSpuCode: selectedData.distributionSpuCode,
        distributionType: selectedData.distributionType,
        supplierId:
          selectedData.distributionType === DistributionTypeEnum.Distribution
            ? selectedData.supplierId!
            : undefined,
      });

      if (success) {
        onApply?.(selectedData);
        cb();
      } else if (errorcodeWhiteList.includes(code ?? 0) && message) {
        msgError(message);
      }
    }
  };

  return (
    <Modal
      type="edit"
      size="l"
      title="选择商品"
      trigger={trigger}
      okText="立即导入"
      onOk={handleOk}
    >
      <Table
        id="goods-match-table"
        columnsSetting={false}
        columns={columns}
        dataSource={data}
        pagination={false}
        rowKey="goodsId"
        scroll={{
          y: 200,
        }}
        rowSelection={{
          type: 'radio',
          onChange: (_, selectedRows) => {
            setSelectedData(selectedRows[0]);
          },
        }}
      />
    </Modal>
  );
};
