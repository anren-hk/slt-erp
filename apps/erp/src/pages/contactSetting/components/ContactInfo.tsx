import {
  Flex,
  Image,
  PhoneFilled,
  Typography,
  useDesignToken,
  UserOutlined,
} from '@slt/base-ui';

const ContactItem = ({ label, value }: { label: string; value: string }) => {
  const token = useDesignToken();
  return (
    <Flex gap={16}>
      <Flex gap={6}>
        <UserOutlined style={{ color: token.colorTextDescription }} />
        <Typography.Text>{label}</Typography.Text>
      </Flex>
      <Flex gap={2}>
        <PhoneFilled
          rotate={90}
          style={{ color: token.colorTextDescription, fontSize: 10 }}
        />
        <Typography.Text>{value}</Typography.Text>
      </Flex>
    </Flex>
  );
};

export const ContactInfo = (props: {
  companyInfo?: { name: string; address: string };
  contactList?: { label: string; value: string }[];
  encrypted?: boolean;
  qrCodeUrl?: string;
}) => {
  const { companyInfo, contactList = [], encrypted, qrCodeUrl } = props;

  const encryptContactList = (contacts: any[]) => {
    return contacts.map((contact) => ({
      label: contact.label.charAt(0) + '*'.repeat(contact.label.length - 1), // 保留姓氏，其余改为*
      value: contact.value.replace(/(\d{3})\d{4}(\d{2})/, '$1****$2'), // 中间的位数改为*
    }));
  };

  const dealContactList = encrypted
    ? encryptContactList(contactList)
    : contactList;

  return (
    <>
      <Typography.Title level={5}>联系方式</Typography.Title>
      <Flex vertical gap={8} className="mb-sm">
        <Flex>
          <Typography.Text type="secondary">公司名称：</Typography.Text>
          <Typography.Text>{companyInfo?.name}</Typography.Text>
        </Flex>
        <Flex>
          <Typography.Text type="secondary">公司地址：</Typography.Text>
          <Typography.Text>{companyInfo?.address}</Typography.Text>
        </Flex>
        {dealContactList.length > 0 ? (
          dealContactList.map((item) => (
            <ContactItem key={item.label} {...item} />
          ))
        ) : (
          <Typography.Text type="secondary">暂未添加联系人</Typography.Text>
        )}
      </Flex>
      {qrCodeUrl ? (
        <Image
          className="border-gray-200 rounded border border-solid"
          src={qrCodeUrl}
          width={100}
          height={100}
        />
      ) : null}
    </>
  );
};
