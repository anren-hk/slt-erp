import { Modal, Table, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { Fragment, useCallback, useMemo, useState } from 'react';

import { type ShopItemOperationRecord } from '@slt/services';

import { DistributionStatus, PlatformTypeEnum } from '@slt/utils';

import { SingleResultModal } from './SingleResultModal';

const { Link } = Typography;

const MultiResultModal = (props: {
  children: (
    showModal: (taskProgress: ShopItemOperationRecord[]) => void,
  ) => React.ReactNode;
}) => {
  const { children } = props;

  const [modalOpen, setModalOpen] = useState(false);

  const [dataSource, setDataSource] = useState<ShopItemOperationRecord[]>([]);

  const showModal = useCallback((taskProgress: ShopItemOperationRecord[]) => {
    setModalOpen(true);

    setDataSource(taskProgress);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const columns = useMemo(() => {
    return [
      {
        title: '操作时间',
        key: 'optTime',
      },
      {
        title: '操作类型',
        key: 'optType',
        render: () => {
          return '修改规格编码';
        },
      },
      {
        title: '操作店铺',
        key: 'platformType',
        render: (platformType: number) => {
          return PlatformTypeEnum[platformType];
        },
      },
      {
        title: '操作状态',
        key: 'optStatus',
        render: (value: number) => {
          return DistributionStatus[value];
        },
      },
      {
        title: '操作数量',
        key: 'shopName',
      },
      {
        title: '成功数量',
        key: 'successNum',
      },
      {
        title: '失败数量',
        key: 'failNum',
      },

      {
        title: '操作人',
        key: 'optUserName',
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_: CommonRecord, record: ShopItemOperationRecord) => {
          return (
            <SingleResultModal
              rowData={record}
              triggerRender={<Link>查看明细</Link>}
            />
          );
        },
      },
    ];
  }, []);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title="查看结果"
        open={modalOpen}
        size="xl"
        footer={false}
        onCancel={closeModal}
      >
        <Table
          resizableHeader={false}
          rowKey="id"
          id="id"
          pagination={false}
          columns={columns}
          dataSource={dataSource}
        />
      </Modal>
    </Fragment>
  );
};

export default MultiResultModal;
