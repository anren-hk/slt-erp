import { Form } from '@slt/base-ui';
import { useMutation, useQuery } from '@slt/net-query';
import {
  distributionMallCheckCooperation,
  supplierMerchantInviteDistributor,
} from '@slt/services';
import { isEmpty } from 'lodash-es';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export const useCollaborationInvitationPopUp = () => {
  const [info, setInfo] = useState<any | null>([]);
  const [formInviteDistribution] = Form.useForm<any>();
  const [searchParams] = useSearchParams();
  const inviteUserId = searchParams.get('inviteUserId');
  const inviteTenantId = searchParams.get('inviteTenantId');
  const channelDetailId = searchParams.get('channelDetailId');
  const { data: distributionMallCheckCooperationData } = useQuery(
    distributionMallCheckCooperation({
      contactId: inviteUserId,
      supplierTenantId: inviteTenantId,
      channelDetailId,
    }),
    {
      queryOptions: { enabled: !!channelDetailId && !!inviteTenantId },
    },
  );

  const [showModal, setShowModal] = useState<boolean>(false);

  const { mutate: mutateSupplierMerchantInviteDistributor } = useMutation(
    supplierMerchantInviteDistributor,
  );

  useEffect(() => {
    if (!isEmpty(distributionMallCheckCooperationData)) {
      setInfo(distributionMallCheckCooperationData ?? {});

      setShowModal(true);
    }
  }, [distributionMallCheckCooperationData]);

  return [
    showModal,
    info,
    formInviteDistribution,
    mutateSupplierMerchantInviteDistributor,
  ];
};
