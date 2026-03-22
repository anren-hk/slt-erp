import { CheckCircleOutlined, Divider, Flex, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';

type Props = {
  children: React.ReactNode;
};

const useStyles = createStyles(({ css, token }) => {
  return {
    wrap: css`
      overflow-y: auto;
      position: relative;
      width: 100%;
      height: 100%;
      background-color: ${token.colorWhite};
      background-image: url('https://staticcdn.shuliantong.cn/app/upload/forever/prod/basic/resource/13/49_39cf2b0baf3a-41ff-a691-b6169ac889d5.png');
      background-repeat: no-repeat;
      background-size: 100% 40%;

      @media (max-height: 730px) {
        background-size: 100% 325px;
      }
    `,
  };
});

export const EasyCastingBackground = (props: Props) => {
  const { children } = props;

  const { styles } = useStyles();

  return (
    <Flex vertical align="center" className={styles.wrap}>
      <Flex vertical className="h-full w-[944px]">
        <Flex vertical className="pb-[22px] pt-[30px]">
          <Typography.Text className="mb-xs text-[56px] font-[300] leading-[84px] text-white">
            易投流
          </Typography.Text>
          <Typography.Text className="mb-base text-[32px] font-[300] leading-[28px] text-white">
            便捷支配资金、投流提升销量
          </Typography.Text>
          <Flex align="center" gap={12}>
            <Typography.Text className="text-lg font-[300] text-white">
              <CheckCircleOutlined className="mr-xxs" />
              按天算利息
            </Typography.Text>
            <div className="h-[14px] w-[2px] bg-white" />
            <Typography.Text className="text-lg font-[300] text-white">
              <CheckCircleOutlined className="mr-xxs" />
              随借随还
            </Typography.Text>
            <div className="h-[14px] w-[2px] bg-white" />
            <Typography.Text className="text-lg font-[300] text-white">
              <CheckCircleOutlined className="mr-xxs" />
              到账速度快
            </Typography.Text>
          </Flex>
        </Flex>
        {children}
      </Flex>
    </Flex>
  );
};
