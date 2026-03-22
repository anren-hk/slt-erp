import {
  Checkbox,
  Typography,
  Flex,
  Image,
  Button,
  UserOutlined,
} from '@slt/base-ui';
import { agreementUrl, collaborationInvitationImg } from '@slt/utils';

import { useInviteConfirmModal } from './useInviteConfirmModal';
import { useCallback, useMemo } from 'react';

type InviteConfirmModalProps = {
  /** 邀请者的名字 */
  inviteName: string;
  /**弹窗类型 */
  type: 'supply' | 'distributor';
  /**供应商合作id */
  cooperationRelationId?: number;
  /**联系人 */
  contactPerson?: string;
  /**联系电话 */
  contactMobile?: string;
  /** 接受操作的回调前的校验 */
  onAccept: () => void;
  /** 取消操作的回调 */
  onCancel: () => void;
};

export const InviteConfirmModal = (props: InviteConfirmModalProps) => {
  const {
    inviteName,
    type,
    cooperationRelationId,
    contactPerson,
    contactMobile,
    onAccept,
    onCancel,
  } = props;

  const {
    checked,
    needReview,
    isRedColorTips,
    handleAcceptCheck,
    handleRedColorTips,
  } = useInviteConfirmModal();
  const handleInvite = useCallback(() => {
    if (!checked) {
      handleRedColorTips(true);
    } else {
      handleRedColorTips(false);
      onAccept();
    }
  }, [checked, handleRedColorTips, onAccept]);

  // modal底部按钮
  const renderFooter = useMemo(() => {
    if (type === 'supply') {
      if (cooperationRelationId) {
        // 表示一对一邀请
        return (
          <Flex justify="center" className="mt-[40px]" gap={10}>
            <Button onClick={onCancel}>暂时不接受</Button>
            <Button type="primary" onClick={handleInvite}>
              接受邀请
            </Button>
          </Flex>
        );
      } else {
        //表示批量邀请
        return (
          <Flex justify="center" className="mt-[40px]" gap={10}>
            <Button onClick={onCancel}>暂不合作</Button>
            <Button type="primary" onClick={handleInvite}>
              去合作
            </Button>
          </Flex>
        );
      }
    }

    if (type === 'distributor') {
      return (
        <Flex justify="center" className="mt-[40px]" gap={10}>
          <Button onClick={onCancel}>暂时不接受</Button>
          <Button type="primary" onClick={handleInvite}>
            接受邀请
          </Button>
        </Flex>
      );
    }

    return null;
  }, [type, cooperationRelationId, onCancel, handleInvite]);

  return (
    <div className="text-center">
      <Flex justify="center">
        <Image
          src={collaborationInvitationImg}
          width={240}
          height={108}
          preview={false}
        />
      </Flex>
      <div className="mt-[16px]">
        <Typography.Text strong className="text-[20px]">
          合作邀请
        </Typography.Text>
      </div>
      <div className="mt-[16px]">
        <Typography.Text>
          {type === 'supply' ? '客户' : '供应商'} 【
          <Typography.Link className="pointer-events-none">
            {inviteName}
          </Typography.Link>
          】 邀请您与他建立合作关系
        </Typography.Text>
      </div>

      {contactPerson ? (
        <Flex justify="center">
          <Flex
            className="mt-[12px] bg-[#FAFAFA] px-[36px] py-[8px]"
            justify="space-between"
            gap={24}
          >
            <div>
              <UserOutlined />
              <Typography.Text className="ml-[4px]">联系人 </Typography.Text>
            </div>
            <Typography.Text className="text-xs">
              {contactPerson || ''}&nbsp;&nbsp;
              {contactMobile || ''}
            </Typography.Text>{' '}
          </Flex>
        </Flex>
      ) : null}
      {Number(needReview) === 1 ? (
        <div className="text-xs mt-[12px]">
          <Typography.Text type="secondary">
            您接受邀请后，需要供应商审核通过后才能达成合作关系
          </Typography.Text>
        </div>
      ) : null}
      <Flex justify="center" className="mt-[12px]" align="center">
        <Checkbox
          checked={checked}
          onChange={(e) => {
            handleAcceptCheck(e.target.checked);
            if (e.target.checked && isRedColorTips) {
              handleRedColorTips(!e.target.checked);
            }
          }}
        >
          <Typography.Text className="text-[12px]">
            我已阅读并充分了解
          </Typography.Text>
        </Checkbox>
        <Typography.Link
          className="text-[12px]"
          href={agreementUrl.sltDistributionCooperation}
          target="_blank"
        >
          《书链通-供分销合作须知》
        </Typography.Link>
      </Flex>
      {isRedColorTips}
      {isRedColorTips ? (
        <div className="mt-[8px]">
          <Typography.Text className="text-[12px] text-[#FF4D4F]">
            *为了保证您的合作更顺畅，请先阅读了解《书链通-供分销合作须知》
          </Typography.Text>
        </div>
      ) : null}
      {renderFooter}
    </div>
  );
};
