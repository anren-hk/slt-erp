import {
  Button,
  Flex,
  Modal,
  msgSuccess,
  Table,
  Image,
  Typography,
} from '@slt/base-ui';
import { copyToClipboard } from '@slt/base-utils';
import { Fragment, useCallback, useState, useRef } from 'react';
import { SaveFailedReasonModal } from '@/components/biz';
import type { SaveFailedReasonModalRef } from '@/components/biz/receipt/saveFailedReasonModal/types';

const PublishFailGoodsModal = (props: {
  failList: {
    errorMsg?: string;
    billNo?: string;
    billId?: string;
  }[];
}) => {
  const saveFailedReasonModalRef = useRef<SaveFailedReasonModalRef>(null);
  const { failList } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleCopyItemCodes = useCallback(() => {
    const codes = failList?.map((item) => item?.billNo).join('\n') || '';
    copyToClipboard(codes).then(() => {
      msgSuccess('复制单据编码成功');
    });
  }, [failList]);

  return (
    <Fragment>
      <Button key="view-failed-data" onClick={showModal}>
        查看推送失败单据
      </Button>
      <Modal
        zIndex={9999}
        type="view"
        title="推送失败单据"
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={(onCancel) => (
          <Flex justify="end" gap={8}>
            <Button onClick={onCancel}>关闭</Button>
            <Button onClick={handleCopyItemCodes}>复制单据编号</Button>
          </Flex>
        )}
        onCancel={closeModal}
      >
        <Table
          resizableHeader
          rowKey="id"
          id="id"
          pagination={false}
          columns={[
            {
              title: '序号',
              key: 'index',
              render: (_value, _record, index) => index + 1,
            },
            {
              title: '单据编号',
              key: 'billNo',
              width: 'billNo',
            },
            {
              title: '失败原因',
              key: 'errorMsg',
              width: 'action',
            },
          ]}
          scroll={{ y: 320 }}
          dataSource={failList}
        />
      </Modal>
    </Fragment>
  );
};

export default PublishFailGoodsModal;
