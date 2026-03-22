import { VerificationStatusEnum } from '../type';
import {
  Descriptions,
  Flex,
  Image,
  Typography,
  type DescriptionsProps,
} from '@slt/base-ui';
import { useMemo } from 'react';
import { bossCustomerAuthenticationDetailQuery } from '@slt/services';
import dayjs from 'dayjs';
import { useQuery } from '@slt/net-query';
import { VerificationTypeEnum } from '@slt/utils';

type CustomerAuthDetailInfoProps = {
  type: VerificationTypeEnum;
  tenantId: string;
};

const { Text } = Typography;

function CustomerAuthDetailInfo(props: CustomerAuthDetailInfoProps) {
  const { type, tenantId } = props;
  const { data } = useQuery(
    bossCustomerAuthenticationDetailQuery({
      authenticationType: type,
      tenantId: tenantId,
    }),
  );

  const idCardValidity = useMemo(() => {
    if (!data) {
      return '';
    }

    const startTime = data.idCardValidity?.startTime
      ? dayjs(data.idCardValidity.startTime).format('YYYY-MM-DD')
      : '';
    const endTime = data.idCardValidity?.endTime
      ? dayjs(data.idCardValidity.endTime).format('YYYY-MM-DD')
      : '';
    if (data.idCardValidity?.noExpiration) {
      return `${startTime} - 长期有效`;
    }
    return `${startTime} - ${endTime}`;
  }, [data]);

  const items: DescriptionsProps['items'] = useMemo(() => {
    if (!data) {
      return [];
    }

    const list = [
      {
        key: 'authType',
        label: '认证类型',
        children: <Text>{VerificationTypeEnum[data.authenticationType]}</Text>,
      },
      {
        key: 'authStatus',
        label: '认证状态',
        children: (
          <Text>{VerificationStatusEnum[data.authenticationStatus]}</Text>
        ),
      },
      {
        key: 'enterpriseName',
        label: '企业名称',
        children: data.companyName,
      },
      {
        key: 'businessLicense',
        label: '营业执照',
        children: <Image height={40} src={data.businessLicense} />,
      },
      {
        key: 'creditCode',
        label: '社会信用代码',
        children: data.unifiedSocialCreditNo,
      },
      {
        key: 'legalPersonName',
        label: '法人姓名',
        children: data.legalPersonName,
      },
      {
        key: 'legalPersonIdCard',
        label: '法人身份证号',
        children: data.legalPersonId,
      },
      {
        key: 'idCardFront',
        label: '身份证国徽面',
        children: <Image height={40} src={data.idCardNationalEmblem} />,
      },
      {
        key: 'idCardBack',
        label: '身份证人像面',
        children: <Image height={40} src={data.idCardFace} />,
      },
      {
        key: 'idCardValidity',
        label: '证件有效期',
        children: <Text>{idCardValidity}</Text>,
      },
    ];

    if (type === VerificationTypeEnum.平台供货) {
      list.push({
        key: 'bookLicense',
        label: '图书经营许可证',
        children: <Image height={40} src={data.bookLicense} />,
      });
    }

    return list;
  }, [data, type, idCardValidity]);

  return (
    <Flex className="h-full w-full">
      <Descriptions className="w-full" bordered items={items} column={2} />
    </Flex>
  );
}

export default CustomerAuthDetailInfo;
