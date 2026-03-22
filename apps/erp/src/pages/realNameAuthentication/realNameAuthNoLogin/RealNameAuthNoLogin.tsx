import { Condition, Empty, Flex, Typography } from '@slt/base-ui';
import { AuthenticationContent } from '../components/authenticationContent/AuthenticationContent';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createStyles } from 'antd-style';

const useStyles = createStyles(({ css, token }) => {
  return {
    wrap: css`
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: ${token.colorFillAlter};
      background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_cbc13fdbd2da-4e80-aab3-168575bc91df.png');
      background-repeat: no-repeat;
      background-size: contain;
    `,
  };
});

const RealNameAuthNoLogin = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('userId') ?? '';
  const memberVerificationId = searchParams.get('memberVerificationId') ?? '';

  const { styles } = useStyles();
  const [isUrlExpired, setIsUrlExpired] = useState(false); // 链接已失效

  return (
    <Flex className={styles.wrap}>
      <Condition visible={isUrlExpired || !userId || !memberVerificationId}>
        <Flex flex={1} justify="center" align="center">
          <Empty description={isUrlExpired ? '链接已失效' : '参数错误'} />
        </Flex>
      </Condition>
      <Condition visible={!!(!isUrlExpired && userId && memberVerificationId)}>
        <Flex vertical flex={1} className="overflow-hidden px-[80px] pb-[66px]">
          <Typography.Title
            level={3}
            className="!m-0 py-lg text-center !text-white"
          >
            企业实名认证
          </Typography.Title>
          <Flex
            vertical
            flex={1}
            className="overflow-hidden rounded-t-lg bg-white px-lg pt-lg"
          >
            <AuthenticationContent
              needLogin={false}
              userId={userId}
              memberVerificationId={memberVerificationId}
              onUrlExpired={(value) => setIsUrlExpired(value)}
            />
          </Flex>
        </Flex>
      </Condition>
    </Flex>
  );
};

export default RealNameAuthNoLogin;
