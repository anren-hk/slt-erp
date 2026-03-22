import React, { useState, useEffect, useRef, useCallback } from 'react';

import {
  Button,
  GoodsImage,
  Input,
  Modal,
  Table,
  SearchOutlined,
  msgWarn,
  Tag,
} from '@slt/base-ui';
import { useGoodsStoreInfoContext } from '../../context';
import type { CommonRecord } from '@slt/base-utils';
import type { DistributionSku } from '@slt/services';
import { DistributionTypeEnum } from '@slt/utils';

interface CurrentPlatformSkuModalProps {
  onOk: (selectedSpecs: DistributionSku[]) => void;

  onChange?: (skuId?: string) => void;
  trigger: (showModal: () => void) => React.ReactNode;
}

/**当前平台资料下的规格信息 */
const CurrentPlatformSkuModal: React.FC<CurrentPlatformSkuModalProps> = ({
  onOk,
  trigger,
  onChange,
}) => {
  const [visible, setVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [selectedRows, setSelectedRows] = useState<DistributionSku[]>([]);
  const [dataSource, setDataSource] = useState<DistributionSku[]>();
  const originDataSource = useRef<DistributionSku[]>([]);

  const { platformInfo } = useGoodsStoreInfoContext();

  useEffect(() => {
    const data = platformInfo?.distributionSku ?? [];
    setDataSource(data);
    originDataSource.current = data;
  }, [platformInfo]);

  const handleSearch = useCallback(() => {
    if (!searchValue.trim()) {
      setDataSource(originDataSource.current);
      return;
    }

    const filtered = originDataSource.current?.filter(
      (item) =>
        item.distributionSkuName?.includes(searchValue) ||
        item.distributionSkuCode?.includes(searchValue),
    );

    setDataSource(filtered);
  }, [searchValue]);

  const onCancel = () => {
    setVisible(false);
    setSelectedRows([]);
    setSearchValue('');
  };

  const handleOk = () => {
    if (!selectedRows.length) {
      msgWarn('请勾选列表数据');
      return;
    }

    onChange?.(selectedRows[0]?.id);

    onOk(selectedRows);
    onCancel();
  };

  const columns = [
    {
      title: '序号',
      dataIndex: 'id',
      key: 'id',
      render: (text: string, record: CommonRecord, index: number) => {
        return index + 1;
      },
    },
    {
      title: '规格图',
      dataIndex: 'imageUrl',
      render: (img?: string) => {
        if (!img) {
          return null;
        }

        return <GoodsImage src={img} size="small" />;
      },
    },
    {
      title: '商品编码',
      dataIndex: 'goodsCode',
      ellipsis: true,
      render: () => (
        <>
          {platformInfo?.distributionType ===
          DistributionTypeEnum.Distribution ? (
            <Tag color="blue">分销</Tag>
          ) : null}
          {platformInfo?.distributionSpuCode}
        </>
      ),
    },
    {
      title: '资料名称',
      dataIndex: 'materialName',
      ellipsis: true,
      render: () => platformInfo?.distributionSpuName,
    },
    {
      title: '规格名称',
      ellipsis: true,
      dataIndex: 'distributionSkuName',
    },
    {
      title: '规格编码',
      ellipsis: true,
      dataIndex: 'distributionSkuCode',
    },
  ];

  const showModal = useCallback(() => {
    setVisible(true);
  }, []);

  return (
    <>
      {trigger(showModal)}
      <Modal
        type="edit"
        title="添加商品规格"
        open={visible}
        onOk={handleOk}
        onCancel={onCancel}
        size="xl"
      >
        <div className="mb-[15px]">
          <Input
            placeholder="输入规格名称/规格编码查询"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            suffix={<SearchOutlined />}
            allowClear
            style={{ width: 300 }}
            autoFocus
          />
          <Button
            type="primary"
            onClick={handleSearch}
            style={{ marginLeft: 8 }}
          >
            查询
          </Button>
        </div>

        <Table
          columnsSetting={false}
          resizableHeader={false}
          scroll={{ y: 400 }}
          dataSource={dataSource}
          columns={columns}
          rowSelection={{
            type: 'radio',
            onChange: (_: React.Key[], selectedRows: DistributionSku[]) => {
              setSelectedRows(selectedRows);
            },
          }}
          rowKey="id"
          pagination={false}
        />
      </Modal>
    </>
  );
};

export default CurrentPlatformSkuModal;
