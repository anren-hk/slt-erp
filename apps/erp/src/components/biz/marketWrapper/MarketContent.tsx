import { Flex } from '@slt/base-ui';
import type { PropsWithChildren } from 'react';
import { useStyles } from './styles';

type Props = PropsWithChildren<{
  wrapperClassName?: string;
  contentClassName?: string;
  needsFooter?: boolean;
}>;

export const MarketContent = (props: Props) => {
  const { children, wrapperClassName, contentClassName } = props;

  const { styles, cx } = useStyles();

  return (
    <Flex
      vertical
      align="center"
      className={cx(styles.wrapper, wrapperClassName)}
    >
      <Flex gap={12} vertical className={cx(styles.content, contentClassName)}>
        {children}
      </Flex>
    </Flex>
  );
};
