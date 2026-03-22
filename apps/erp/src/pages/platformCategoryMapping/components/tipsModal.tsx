import { Button, Flex, Modal, Table, Typography } from '@slt/base-ui';
import { Fragment, useCallback, useState } from 'react';

const TipsModal = (props: {
  children: (showModal: () => void) => React.ReactNode;
}) => {
  const { children } = props;
  const [modalOpen, setModalOpen] = useState(false);
  const showModal = useCallback(() => {
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <Fragment>
      {children(showModal)}
      <Modal
        type="view"
        title="平台类目映射说明"
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={(onCancel) => (
          <Button type="primary" key="known" onClick={onCancel}>
            我知道了
          </Button>
        )}
        onCancel={closeModal}
      >
        <Typography.Paragraph>
          <Typography.Text strong> 1、平台类目映射有什么作用?</Typography.Text>

          <Typography.Paragraph>
            <Typography.Text>
              该功能主要是将“平台铺货资料”的【选品市场分类】和各个平台【商品类目】建立对应关系，后续在维护各个平台铺货资料的时候则通过商品的选品市场分类找到平台的商品类目，不用再去手动选择平台商品类目，便于快速维护商品的铺货资料。
            </Typography.Text>
          </Typography.Paragraph>
        </Typography.Paragraph>

        <Typography.Paragraph>
          <Typography.Text strong> 2、如何创建平台类目映射?</Typography.Text>

          <Typography.Paragraph>
            <div>
              <Typography.Text>
                方法一:通过平台类目映射功能，手动创建“选品市场分类”和各个“平台商品类目”映射关系。
              </Typography.Text>
            </div>

            <div>
              <Typography.Text>
                方法二:在维护各个电商平台铺货资料时，在保存铺货资料后，系统会自动创建商品所属“选品市场分类”和“平台商品类目对应关系。如果当前“平台商品类目”已经和“选品市场分类”已经存在对应关系，则系统会按照最新的关系进行修改。
              </Typography.Text>
            </div>
          </Typography.Paragraph>
        </Typography.Paragraph>
      </Modal>
    </Fragment>
  );
};

export default TipsModal;
