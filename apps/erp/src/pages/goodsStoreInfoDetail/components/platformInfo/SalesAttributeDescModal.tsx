import { Button, Flex, Modal, Table, Typography } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { Fragment, useCallback, useState } from 'react';

/**销售属性说明弹窗 */
const SalesAttributeDescModal = (props: {
  modalTitle?: string;
  customInstructions?: React.ReactNode;
  tableRulesColumns?: CommonRecord[];
  tableRulesDataSource?: CommonRecord[];
}) => {
  const {
    modalTitle = '',
    tableRulesColumns = [],
    tableRulesDataSource = [],
    customInstructions = <></>,
  } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <Fragment>
      <Typography.Link onClick={showModal}>销售属性说明</Typography.Link>
      <Modal
        type="view"
        title={modalTitle}
        open={modalOpen}
        size="xl"
        destroyOnClose
        footer={(onCancel) => (
          <Button key="known" onClick={onCancel}>
            我知道了
          </Button>
        )}
        onCancel={closeModal}
      >
        {customInstructions}
        <Table
          resizableHeader={false}
          id="salesAttributeDescModal"
          pagination={false}
          columns={tableRulesColumns}
          dataSource={tableRulesDataSource}
        />
      </Modal>
    </Fragment>
  );
};

export default SalesAttributeDescModal;
