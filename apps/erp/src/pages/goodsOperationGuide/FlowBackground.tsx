import { Flex, Typography } from '@slt/base-ui';
import { createStyles } from 'antd-style';
import { twMerge } from 'tailwind-merge';

interface Props {
  value: string;
  active: boolean;
  onClick: () => void;
}

export const FlowBackground = (props: Props) => {
  const { value, active, onClick } = props;

  const { styles } = useStyle();

  return (
    <Flex
      className={twMerge(
        'relative h-[360px] w-[246px] rounded-lg border border-solid',
        active && 'active border-primary',
      )}
      onClick={onClick}
    >
      <Flex
        align="center"
        justify="center"
        className="h-[42px] w-full rounded-t-lg bg-primary"
      >
        <Typography.Text
          className={twMerge(
            'text-base font-strong',
            styles.flowBackgroundText,
          )}
        >
          {value}
        </Typography.Text>
      </Flex>
      <div
        className={twMerge(styles.flowBackgroundArrow, active && 'active')}
      />
    </Flex>
  );
};

const useStyle = createStyles(({ css }) => {
  return {
    flowBackgroundText: css`
      color: #ffffff !important;
    `,
    flowBackgroundArrow: css`
      &.active::after {
        content: ' ';
        position: absolute;
        bottom: -12px;
        left: 50%;
        transform: translateX(-50%);
        width: 12px;
        height: 12px;
        clip-path: polygon(0 0, 100% 0, 50% 100%);
        background-color: #1677ff;
      }
    `,
  };
});
