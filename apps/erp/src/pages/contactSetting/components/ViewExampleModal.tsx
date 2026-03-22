import { Flex, Modal, Typography } from '@slt/base-ui';
import { ContactInfo } from './ContactInfo';

const contactList = [
  { label: '张三', value: '13594137735' },
  { label: '李四', value: '13594137736' },
];

const companyInfo = {
  name: '张三',
  address: '公司地址',
};

export const ViewExampleModal = () => {
  return (
    <Modal
      title="查看示例"
      type="view"
      size="l"
      footer={false}
      trigger={<Typography.Link>查看示例</Typography.Link>}
      alert={{
        type: 'warning',
        message:
          '如果设置“仅合作商家可见”时，则未合作用户看不到联系人、联系电话和二维码联系方式',
      }}
    >
      <Flex gap={24} justify="space-between" className="mt-base">
        <Flex vertical flex={1}>
          <Typography.Title level={5}>可见样式</Typography.Title>
          <Flex
            vertical
            className="border-gray-200 rounded border border-solid p-sm"
            gap={12}
          >
            <ContactInfo
              companyInfo={companyInfo}
              contactList={contactList}
              qrCodeUrl="https://staticcdn.shuliantong.cn/app/upload/forever/debug/basic/default/36/1554251_204_204_90d40ec58ea7-49a5-8aa2-35cb65be85c0.png"
            />
          </Flex>
        </Flex>
        <Flex vertical flex={1}>
          <Typography.Title level={5}>不可见样式</Typography.Title>
          <Flex
            vertical
            className="border-gray-200 rounded border border-solid p-sm"
          >
            <ContactInfo
              companyInfo={companyInfo}
              contactList={contactList}
              encrypted
            />
          </Flex>
        </Flex>
      </Flex>
    </Modal>
  );
};
