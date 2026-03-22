import {
  Descriptions,
  Modal,
  Tabs,
  Typography,
  type TableColumnType,
} from '@slt/base-ui';
import { parseJSON } from '@slt/base-utils';

import { BizTable } from '@slt/biz-ui';

import {
  hubDockingErpDetailList,
  type hubDockingErpDetailListDTO,
} from '@slt/services';
import { CaptureProductTypeEnum } from '@slt/utils';

import { useCallback, useMemo, useRef, useState } from 'react';

const { Text, Link } = Typography;

enum StatusMap {
  '抓取成功' = 1,
  '抓取失败' = 2,
}

export const ResultModal = (props: {
  rowData: hubDockingErpDetailListDTO;
  triggerRender?: React.ReactNode;
  dockingId: string;
}) => {
  const { rowData, triggerRender = <Link>查看详情</Link>, dockingId } = props;

  const [activeKey, setActiveKey] = useState<string>('success');
  const [failLength, setFailLength] = useState(0);
  const [successLength, setSuccessLength] = useState(0);

  const items = [
    {
      key: '1',
      label: '操作时间',
      children: rowData?.gmtCreate,
    },
    {
      key: '2',
      label: '抓取ERP',
      children: rowData?.erpName,
    },
    {
      key: '3',
      label: '触发方式',
      children: CaptureProductTypeEnum[rowData?.downloadType],
    },
    {
      key: '4',
      label: '抓取商品类型',
      children: rowData?.bizDesc,
    },
  ];

  const columns: TableColumnType<hubDockingErpDetailListDTO>[] = useMemo(() => {
    return [
      {
        title: 'ERP商品编码',
        key: 'spuNo',
        render: (value, record) => {
          return <Text>{record?.detailInfo.spuNo}</Text>;
        },
      },
      {
        title: 'ERP商品名称',
        key: 'spuName',
        render: (value, record) => {
          return <Text>{record?.detailInfo.spuName}</Text>;
        },
      },
      {
        title: 'ERP规格编码',
        key: 'skuNo',
        render: (value, record) => {
          return <Text>{record?.detailInfo.skuNo}</Text>;
        },
      },
      {
        title: 'ERP规格名称',
        key: 'skuName',
        render: (value, record) => {
          return <Text>{record?.detailInfo.skuName}</Text>;
        },
      },

      {
        title: '抓取结果',
        key: 'status',
        render: (value) => {
          return (
            <Text
              className={`${value === StatusMap.抓取成功 ? 'text-success' : 'text-error'}`}
            >
              {StatusMap[value]}
            </Text>
          );
        },
      },
      {
        title: '失败原因',
        width: 300,
        key: 'failedReason',
        hidden: activeKey !== 'failed',
      },
    ];
  }, [activeKey]);

  const beforeListData = useCallback((data: hubDockingErpDetailListDTO[]) => {
    return data.map((item) => ({
      ...item,
      detailInfo: parseJSON(item.detailInfo),
    }));
  }, []);

  return (
    <Modal
      type="view"
      size="l"
      zIndex={9999}
      trigger={triggerRender}
      title="ERP商品抓取结果"
      footer={false}
    >
      <Descriptions items={items} />
      <Tabs
        activeKey={activeKey}
        className="w-full"
        onChange={setActiveKey}
        items={[
          {
            label: `抓取成功（${successLength}）`,
            key: 'success',
            forceRender: true,
            children: (
              <BizTable
                requestConfig={{
                  api: {
                    url: hubDockingErpDetailList,
                  },
                  extraParams: {
                    recordId: dockingId,
                    //成功
                    detailStatus: 1,
                  },
                  beforeData: {
                    beforeListData: (data, res) => {
                      setSuccessLength(res.total);

                      return beforeListData(data);
                    },
                  },
                }}
                search={false}
                table={{
                  id: 'tableSuccess',
                  columns,
                  rowSelection: false,
                  scroll: { y: 400 },
                }}
              />
            ),
          },
          {
            label: `抓取失败（${failLength}）`,
            key: 'failed',
            forceRender: true,
            children: (
              <BizTable
                requestConfig={{
                  api: {
                    url: hubDockingErpDetailList,
                  },
                  extraParams: {
                    recordId: dockingId,
                    //失败
                    detailStatus: 2,
                  },
                  beforeData: {
                    beforeListData: (data, res) => {
                      setFailLength(res.total);
                      return beforeListData(data);
                    },
                  },
                }}
                search={false}
                table={{
                  id: 'tableFailed',
                  columns,
                  rowSelection: false,
                  scroll: { y: 400 },
                }}
              />
            ),
          },
        ]}
      />
    </Modal>
  );
};
