import {
  Flex,
  Space,
  Typography,
  Image,
  useDesignToken,
  Popover,
} from '@slt/base-ui';
import {
  agreementUrl,
  contactInfo,
  ContactInfoType,
  marketFooterLogoUrl,
  sltGzhQRCode,
} from '@slt/utils';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ prefixCls, token, css, cx }) => {
  return {
    titleLink: css`
      color: ${token.colorBgSolid} !important;
      &:hover {
        color: ${token.colorInfoText} !important;
      }
    `,
  };
});

const { Text, Link } = Typography;

const navigationLinks = [
  {
    title: '关于云梯',
    link: 'https://www.yunti.ren',
  },
  {
    title: '联系我们',
    hover: (
      <Flex vertical>
        <Flex vertical>
          <Text>技术服务</Text>
          <Flex vertical>
            {contactInfo[ContactInfoType.技术服务].map((item, index) => (
              <Text key={index}>{`${item.contactName}：${item.phone}`}</Text>
            ))}
          </Flex>
        </Flex>
        <Flex vertical className="mt-xxs">
          <Text>商务合作</Text>
          <Flex vertical>
            {contactInfo[ContactInfoType.商务合作].map((item, index) => (
              <Text key={index}>{`${item.contactName}：${item.phone}`}</Text>
            ))}
          </Flex>
        </Flex>
      </Flex>
    ),
  },
  {
    title: '知识产品保护',
  },
  {
    title: '著作权与商标声明',
  },
  {
    title: '廉正举报',
  },
  {
    title: '法律声明',
    link: agreementUrl.sltLegalNotice,
  },
  {
    title: '服务条款',
    link: agreementUrl.sltServiceAgreement,
  },
  {
    title: '隐私政策',
    link: agreementUrl.sltMarketPrivacyPolicy,
  },
  {
    title: '网站导航',
  },
];

export const MarketFooter = () => {
  const { styles } = useStyles();
  const token = useDesignToken();

  return (
    <Flex
      justify="center"
      align="center"
      gap={48}
      style={{ height: 218, padding: '48px 0' }}
    >
      <Flex>
        <Image
          preview={false}
          width={330}
          height={46}
          src={marketFooterLogoUrl}
        />
      </Flex>
      <Flex gap={48}>
        <Flex vertical gap={16}>
          <Flex align="center">
            <Space key="link" split="|" size={4}>
              {navigationLinks.map((link) => {
                if (link.hover) {
                  return (
                    <Popover content={link.hover} trigger="hover">
                      <Link key={link.title} className={styles.titleLink}>
                        {link.title}
                      </Link>
                    </Popover>
                  );
                }
                if (!link.link) {
                  return <Text key={link.title}>{link.title}</Text>;
                }
                return (
                  <Link
                    key={link.title}
                    className={styles.titleLink}
                    href={link.link}
                    target="_blank"
                  >
                    {link.title}
                  </Link>
                );
              })}
            </Space>
          </Flex>
          <Flex>
            <Space>
              <Typography.Text style={{ color: token.colorTextTertiary }}>
                Copyright © Yunti All Rights Reserved 版权所有
              </Typography.Text>
              <Typography.Text style={{ color: token.colorTextTertiary }}>
                ©湖州云梯科技有限公司版权所
              </Typography.Text>
            </Space>
          </Flex>
          <Flex>
            <Space>
              <Typography.Text style={{ color: token.colorTextTertiary }}>
                浙ICP备15000134号-10
              </Typography.Text>
              <Typography.Text style={{ color: token.colorTextTertiary }}>
                浙公网安备 33011002015936号
              </Typography.Text>
            </Space>
          </Flex>
        </Flex>
        <Flex>
          <Image preview={false} width={119} height={122} src={sltGzhQRCode} />
        </Flex>
      </Flex>
    </Flex>
  );
};
