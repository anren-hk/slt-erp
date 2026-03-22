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
import { Fragment, useCallback, useState, type ReactElement } from 'react';

const SyncFailGoodsModal = (props: {
  failList: {
    failMsg?: string;
    goodsName?: string;
    goodsNo?: string;
  }[];
  shopInfo: {
    shopLogo?: string;
    shopName?: string;
  };
}) => {
  const { failList, shopInfo } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  const handleCopyItemCodes = useCallback(() => {
    const codes = failList?.map((item) => item?.goodsNo).join('\n') || '';
    copyToClipboard(codes).then(() => {
      msgSuccess('复制商品编码成功');
    });
  }, [failList]);

  return (
    <Fragment>
      <Button key="view-failed-data" onClick={showModal}>
        查看同步失败商品
      </Button>
      <Modal
        zIndex={9999}
        type="view"
        title="同步失败商品"
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={(onCancel) => (
          <Flex justify="end" gap={8}>
            <Button onClick={onCancel}>关闭</Button>
            <Button onClick={handleCopyItemCodes}>复制商品编码</Button>
          </Flex>
        )}
        onCancel={closeModal}
      >
        <Flex className="mb-[10px]" gap={8} align="center">
          <Image
            src={shopInfo?.shopLogo}
            width={24}
            height={24}
            preview={false}
          />
          <Typography.Text>{shopInfo?.shopName}</Typography.Text>
          <Typography.Text>
            共
            <Typography.Text className="text-error">
              {failList?.length}
            </Typography.Text>
            个商品同步失败
          </Typography.Text>
        </Flex>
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
              title: '商品编码',
              key: 'goodsNo',
            },
            {
              title: '商品名称',
              key: 'goodsName',
            },
            {
              title: '失败原因',
              key: 'failMsg',
            },
          ]}
          scroll={{ y: 320 }}
          dataSource={failList}
        />
      </Modal>
    </Fragment>
  );
};

export default SyncFailGoodsModal;
