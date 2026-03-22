import { Button, Flex, Modal, Table, Typography } from '@slt/base-ui';
import { Fragment, useCallback, useState } from 'react';

const AgreementModal = (props: {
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
        title=""
        open={modalOpen}
        size="m"
        destroyOnClose
        footer={false}
        onCancel={closeModal}
      >
        <h2 className="text-center">免密登录授权协议</h2>
        <p style={{ textIndent: '2ch' }}>
          <Typography.Text>
            欢迎使用湖州云梯科技有限公司及其关联公司（以下简称“云梯科技”）为您提供的书链通系统平台。请您审慎并完整阅读以下内容，您点击“同意”则视为您已阅读并同意本协议，本协议即在您与云梯科技之间产生法律效力，成为对双方均具有约束力的法律文件。
          </Typography.Text>
        </p>
        <p>
          <Typography.Text className="font-[600]">
            {' '}
            一、授权范围
          </Typography.Text>
        </p>
        <p style={{ textIndent: '2ch' }}>
          <Typography.Text>
            您同意授权云梯科技及其技术支持人员通过免密登录方式访问您的书链通系统账号，对书链通系统运行过程中出现的故障、错误、功能异常等技术问题进行排查，并对与技术问题排查相关的用户数据进行查询。{' '}
          </Typography.Text>
        </p>
        <p>
          <Typography.Text className="font-[600]">
            {' '}
            二、授权时效
          </Typography.Text>
        </p>
        <p style={{ textIndent: '2ch' }}>
          <Typography.Text>
            本协议项下单次授权有效期为1小时，自您点击“同意”授权之时起算。在有效期内，云梯科技及其技术支持人员可基于授权目的访问您的账号。若超出前述授权时效，则需要获得您的重新授权
          </Typography.Text>
        </p>
        <p>
          <Typography.Text className="font-[600]">
            {' '}
            三、数据安全
          </Typography.Text>
        </p>
        <p style={{ textIndent: '2ch' }}>
          <Typography.Text>
            云梯科技承诺仅将通过免密登录方式查询到的用户数据用于技术问题排查，不会向任何第三方披露或用于超出本协议范围之外的其他用途，并将采取必要技术措施保障您的数据安全，防止未经授权的访问和数据泄露。
          </Typography.Text>
        </p>
        <p>
          <Typography.Text className="font-[600]">
            {' '}
            四、责任限制及免责事由{' '}
          </Typography.Text>
        </p>
        <p>
          <Flex style={{ textIndent: '2ch' }}>
            <Typography.Text>
              1.
              云梯科技不对因不可抗力事件（包括但不限于因计算机及互联网的特殊性，遭受黑客攻击、病毒入侵等；政府行为，如法规政策调整等原因）导致的任何损失承担责任。但云梯科技将在不可抗力事件发生后及时通知您，并采取合理措施减少损失的扩大。
            </Typography.Text>
          </Flex>
          <Flex style={{ textIndent: '2ch' }}>
            <Typography.Text>
              2.
              在任何情况下，云梯科技均不对任何间接性、后果性、惩罚性、偶然性、特殊性或刑罚性的损失承担责任，该等损失包括但不限于任何因本协议、书链通系统平台或服务引起的收入损失、利润损失、业务中断或其他无形损失。
            </Typography.Text>
          </Flex>
        </p>
        <p>
          <Typography.Text className="font-[600]">
            {' '}
            五、法律适用
          </Typography.Text>
        </p>
        <p>
          <Flex>
            <Typography.Text style={{ textIndent: '2ch' }}>
              1.
              本协议的订立、生效、履行、解释、修订、终止及纠纷解决，适用中华人民共和国法律法规（仅为本协议之目的，不包括香港特别行政区及澳门特别行政区法律法规，和中国台湾地区有关规定）。
            </Typography.Text>
          </Flex>
          <Flex>
            <Typography.Text style={{ textIndent: '2ch' }}>
              2.
              因本协议引起的或与本协议有关的一切纠纷或争议，应首先由双方协商解决。协商不成的，您同意将纠纷或争议提交被告所在地有管辖权的人民法院诉讼解决。
            </Typography.Text>
          </Flex>
        </p>
      </Modal>
    </Fragment>
  );
};

export default AgreementModal;
