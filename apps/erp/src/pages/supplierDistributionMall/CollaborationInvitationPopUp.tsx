import { Modal, message, Form, ConfigForm, msgSuccess } from '@slt/base-ui';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import {
  supplierMerchantCheckAlReadyExistRelation,
  supplierMerchantInviteDistributor,
  type DistributionMallVO,
} from '@slt/services';

import { useCollaborationInvitationPopUp } from './useCollaborationInvitationPopUp';
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useUserInfo } from '@/store/system';
import { createStyles } from 'antd-style';

import { isNil } from 'lodash-es';
import { cooperationInviteConfigs } from './formConfig';
import { InviteConfirmModal } from '@/components/biz';

const useStyles = createStyles(({ prefixCls, token, css }) => ({
  container: css`
    text-align: center;
    .ant-checkbox + span {
      font-size: 12px;
    }
    .ant-modal-body {
      padding-top: 0;
    }
  `,
}));

const CollaborationInvitationPopUp: React.FC<{
  info?: any;
  onClose?: (noPrompt: boolean) => void;
  reloadMallInfo: () => Promise<NetQueryDataType<DistributionMallVO>>;
}> = (props) => {
  const { reloadMallInfo } = props;
  const [formInviteDistribution] = Form.useForm<any>();
  const [showModal, info] = useCollaborationInvitationPopUp();
  const [open, setOpen] = useState(false);
  const userInfo = useUserInfo();
  const { search } = useLocation();
  const searchParams = new URLSearchParams(search ?? '');
  const needReview = searchParams.get('needReview');
  const inviteUserId = searchParams.get('inviteUserId');
  const operatorUserId = searchParams.get('operatorUserId');
  const relationId = searchParams.get('relationId');
  const inviteTenantId = searchParams.get('inviteTenantId');
  useEffect(() => {
    setOpen(showModal);
  }, [showModal]);
  const [checked, setChecked] = useState(false);
  const [isRedColorTips, setIsRedColorTips] = useState(false);
  const { styles } = useStyles();

  const { mutate: checkAlReadyExistRelation } = useMutation(
    supplierMerchantCheckAlReadyExistRelation,
  );
  const { mutate: mutateSupplierMerchantInviteDistributor } = useMutation(
    supplierMerchantInviteDistributor,
  );

  const handleInvite = useCallback(
    async (targetRelationId?: string) => {
      const commonParams = {
        sourceRelationId: relationId,
        supplerTenantId: inviteTenantId,
        needReview: 0,
        operatorUserId,
      };

      const res = await mutateSupplierMerchantInviteDistributor({
        ...commonParams,
        targetRelationId,
      });

      if (res.success) {
        setOpen(false);
        msgSuccess('接受邀请成功');
        // 重新请求接口
        reloadMallInfo();
      }
      // 链接失效
      if (res.code === 400) {
        setOpen(false);
      }
    },
    [
      relationId,
      inviteTenantId,
      operatorUserId,
      reloadMallInfo,
      mutateSupplierMerchantInviteDistributor,
    ],
  );

  const acceptInvitation = async () => {
    if (
      inviteUserId &&
      userInfo?.userId !== undefined &&
      inviteUserId == String(userInfo?.userId)
    ) {
      message.error('不允许和自己合作');
      return;
    }

    if (relationId !== 'null') {
      if (!isNil(inviteTenantId)) {
        const res = await checkAlReadyExistRelation({
          supplierTenantId: inviteTenantId,
        });

        if (res.data === false) {
          Modal.confirm({
            title: '合作邀请',
            icon: null,
            content: (
              <>
                <div>
                  请确认是否关联系统已有的供应商数据，未关联将新增一条供应商信息
                </div>
                <Form
                  name="checkAlReadyExistRelation"
                  labelWidth={90}
                  form={formInviteDistribution}
                  enableUnsavedWarning={false}
                >
                  <ConfigForm list={cooperationInviteConfigs} proportion={1} />
                </Form>
              </>
            ),
            onOk: async () => {
              const formData = formInviteDistribution.getFieldsValue();
              const { value } = formData.merchantCustomName || {};
              const targetRelationId = value
                ? JSON.parse(value)?.relationId
                : undefined;

              // 合并公共参数和 targetRelationId 参数
              await handleInvite(targetRelationId);
            },
          });
        } else {
          // 无需弹出 Modal，直接处理
          await handleInvite(); // 直接处理，无需额外的 targetRelationId
        }
      }
      return;
    }

    // 若没有 relationId，直接进行邀请
    const resData = await mutateSupplierMerchantInviteDistributor({
      ...info,
      operatorUserId,
    });

    if (resData.data) {
      message.success('已接受邀请');
      reloadMallInfo();
      setOpen(false);
    }
  };

  return (
    <Modal
      title={relationId !== 'null' ? '合作邀请' : '推广链接'}
      maskArea="body"
      open={open}
      onCancel={() => {
        // onClose(checked);
        setOpen(false);
        setChecked(false);
        setIsRedColorTips(false);
      }}
      type="edit"
      footer={false}
      className={styles.container}
    >
      <InviteConfirmModal
        type="distributor"
        inviteName={info?.supplierName}
        contactPerson={info?.contactPerson}
        contactMobile={info?.contactMobile}
        onAccept={acceptInvitation}
        onCancel={() => {
          setOpen(false);
        }}
      />
    </Modal>
  );
};

export default CollaborationInvitationPopUp;
