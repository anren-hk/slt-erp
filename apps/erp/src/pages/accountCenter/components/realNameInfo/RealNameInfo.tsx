import { Descriptions, Flex, Typography } from '@slt/base-ui';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import { formatDateAndTime } from '@slt/base-utils';
import type { PayMemberCenterInfoDTO } from '@slt/services';
import { PersonSexEnum, PLACEHOLDER } from '@slt/utils';

type Props = {
  memberDetail?: PayMemberCenterInfoDTO;
};

/** 账户中心-实名信息 */
export const RealNameInfo = (props: Props) => {
  const { memberDetail } = props;

  const legalPersonCardExpirationDate = useMemo(() => {
    if (
      memberDetail?.legalPersonCardExpirationStartDate &&
      memberDetail?.legalPersonCardExpirationEndDate
    ) {
      let date =
        formatDateAndTime(
          dayjs(memberDetail?.legalPersonCardExpirationStartDate),
          '年月日',
        ) + ' ~ ';
      if (memberDetail?.legalPersonCardExpirationEndDate !== '长期') {
        date += formatDateAndTime(
          dayjs(memberDetail?.legalPersonCardExpirationEndDate),
          '年月日',
        );
      } else {
        date += '长期';
      }
      return date;
    } else {
      return undefined;
    }
  }, [
    memberDetail?.legalPersonCardExpirationEndDate,
    memberDetail?.legalPersonCardExpirationStartDate,
  ]);

  return (
    <Flex vertical gap={8}>
      <Typography.Title level={4}>实名信息</Typography.Title>
      <Descriptions
        items={[
          {
            key: '1',
            label: '证件名称',
            children: memberDetail?.legalPersonRealName,
          },
          {
            key: '2',
            label: '证件号码',
            children: memberDetail?.legalPersonCardNo,
          },
          {
            key: '3',
            label: '性别',
            children: PersonSexEnum[Number(memberDetail?.legalPersonSex)] || '',
          },
          {
            key: '4',
            label: '签发机关',
            children: memberDetail?.legalPersonCardSignOrganization,
          },
          {
            key: '5',
            label: '有效期',
            children: legalPersonCardExpirationDate,
          },
          {
            key: '6',
            label: '地址',
            children: memberDetail?.legalPersonAddress,
          },
        ]}
      />
    </Flex>
  );
};
