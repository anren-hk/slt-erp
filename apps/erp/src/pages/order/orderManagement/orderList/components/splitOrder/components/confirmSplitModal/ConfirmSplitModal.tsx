import { createStyles } from 'antd-style';
import { FileTextOutlined, Flex, Modal, Table } from '@slt/base-ui';
import type { SplitOrderDTO } from '../../types';
import { getColumns } from './columns';

type Props = {
  visible: boolean;
  confirmLoading: boolean;
  previewSplitList: SplitOrderDTO[];
  onCancel: () => void;
  onOk: () => void;
};

export const ConfirmSplitModal = (props: Props) => {
  const {
    visible,
    confirmLoading,
    previewSplitList = [],
    onCancel,
    onOk,
  } = props;
  const { styles } = useStyles();

  return (
    <Modal
      type="edit"
      size="xl"
      title="确定拆分"
      open={visible}
      confirmLoading={confirmLoading}
      destroyOnClose
      onCancel={onCancel}
      onOk={onOk}
      wrapClassName={styles.split_order_modal}
    >
      <h2 className="text-center">拆分后订单列表</h2>
      {previewSplitList?.length > 0
        ? previewSplitList.map((item, idx) => {
            const { goodsList } = item;
            return goodsList?.length > 0 ? (
              <Flex vertical key={idx} className="mb-base">
                <div className="mb-xxs">
                  <FileTextOutlined className="mr-[2px]" />
                  新订单{idx + 1}
                </div>
                <Table
                  id="previewSplitList"
                  columns={getColumns()}
                  dataSource={goodsList}
                  pagination={false}
                />
              </Flex>
            ) : null;
          })
        : null}
    </Modal>
  );
};

const useStyles = createStyles(({ token, css, prefixCls }) => {
  return {
    split_order_modal: css`
      .${prefixCls}-modal-body {
        padding-top: ${token.paddingSM}px;
      }
    `,
  };
});
