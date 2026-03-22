import { Modal, Table, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { Fragment, useCallback, useMemo, useState } from 'react';
import { usePlatformRolloutModalContext } from '../contexts';
import { basicOperateProductDistributionCheckMultiMUtilDetail } from '@slt/services';
import { useQuery } from '@slt/net-query';
import { DistributionStatus } from '@slt/utils';
import { DistributionOperationType } from '@slt/utils';
import {
  DistributeDetailsModal,
  DistributionSource,
} from '@/pages/productListingMgmt/eCommercePlatformListingRecords/DistributeDetailsModal';

const { Text, Link } = Typography;

const MultiResultModal = (props: {
  children: (showModal: (taskIds: string) => void) => React.ReactNode;
}) => {
  const { children } = props;
  const { isUpdateRollout } = usePlatformRolloutModalContext();
  const [taskIds, setTaskIds] = useState<string>('');

  const [modalOpen, setModalOpen] = useState(false);

  const { data } = useQuery(
    basicOperateProductDistributionCheckMultiMUtilDetail({ ids: taskIds }),
    {
      queryOptions: {
        enabled: modalOpen && !!taskIds,
      },
    },
  );

  const showModal = useCallback((taskIds: string) => {
    setModalOpen(true);
    setTaskIds(taskIds);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const columns = useMemo(() => {
    return [
      {
        title: '铺货时间',
        key: 'distributionTime',
      },
      {
        title: '铺货类型',
        key: 'rolloutOptType',
        render: (value: number) => {
          return DistributionOperationType[value];
        },
      },
      {
        title: '铺货店铺',
        key: 'shopName',
      },
      {
        title: `铺货结果`,

        key: 'distributionStatus',
        render: (value: DistributionStatus) => {
          switch (value) {
            case DistributionStatus.铺货中:
              return <Text type="warning">{DistributionStatus[value]}</Text>;
            case DistributionStatus.全部失败:
              return <Text type="danger">{DistributionStatus[value]}</Text>;
            default:
              return <Text type="success">{DistributionStatus[value]}</Text>;
          }
        },
      },
      {
        title: '铺货途径',
        key: 'distributionSource',
        render: (value: number) => {
          return DistributionSource[value];
        },
      },
      {
        title: '铺货商品数',
        key: 'totalProducts',
      },
      {
        title: '成功数量',
        key: 'successfulCount',
        render: (value: number, record: { distributionStatus: number }) =>
          record.distributionStatus === 1 ? (
            '-'
          ) : (
            <Text type="success">{value}</Text>
          ),
      },
      {
        title: '失败数量',
        key: 'failedCount',
        render: (value: number, record: { distributionStatus: number }) =>
          record.distributionStatus === 1 ? (
            '-'
          ) : (
            <Text type="danger">{value}</Text>
          ),
      },
      {
        title: '操作人',
        key: 'createUserName',
      },
      {
        title: '操作',
        key: 'action',
        width: 'action',
        fixed: 'right',
        render: (_, record: CommonRecord) => {
          return (
            <DistributeDetailsModal
              closeExecuteRolloutModal={closeModal}
              rowData={record}
              isUpdate={isUpdateRollout}
              triggerRender={<Link>查看明细</Link>}
            />
          );
        },
      },
    ];
  }, [closeModal, isUpdateRollout]);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title={`${isUpdateRollout ? '更新' : '铺货'}结果`}
        open={modalOpen}
        size="xl"
        destroyOnClose
        footer={() => <></>}
        onCancel={closeModal}
      >
        <Table
          resizableHeader={false}
          rowKey="id"
          id="id"
          pagination={false}
          columns={columns}
          dataSource={data}
        />
      </Modal>
    </Fragment>
  );
};

export default MultiResultModal;
