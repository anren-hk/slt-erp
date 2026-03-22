import { ConfigProvider, Flex, marketTheme } from '@slt/base-ui';
import { Fragment, type PropsWithChildren } from 'react';
import { MarketFooter } from './MarketFooter';
import { useStyles } from './styles';
import { MarketHeader, type MarketHeaderProps } from './MarketHeader';
import { MarketContent } from './MarketContent';

type Props = PropsWithChildren<{
  wrapperClassName?: string;
  contentClassName?: string;
  needsHeader?: boolean;
  needsFooter?: boolean;
  marketHeaderProps?: MarketHeaderProps;
  showBgImg?: boolean;
}>;

export const MarketWrapper = (props: Props) => {
  const {
    needsFooter = true,
    needsHeader = true,
    marketHeaderProps,
    showBgImg = true,
    ...rest
  } = props;

  const { styles, cx } = useStyles();

  return (
    <ConfigProvider theme={marketTheme}>
      <Flex vertical className="h-full w-full">
        {needsHeader ? <MarketHeader {...marketHeaderProps} /> : null}
        <div
          className={cx('flex-1 bg-fill-tertiary', {
            [styles.market_wrapper]: showBgImg,
          })}
        >
          <MarketContent {...rest} />
        </div>
        {needsFooter ? (
          <Flex justify="center" className={styles.footerWrapper}>
            <MarketFooter />
          </Flex>
        ) : null}
      </Flex>
    </ConfigProvider>
  );
};
