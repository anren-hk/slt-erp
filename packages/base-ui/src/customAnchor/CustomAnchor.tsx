import React from 'react';
import { Anchor, Flex, type AnchorProps } from 'antd';
import { createStyles } from 'antd-style';

type CustomAnchorProps = AnchorProps & {
  showRightBorder?: boolean;
};

export const CustomAnchor = (props: CustomAnchorProps) => {
  const { styles, cx } = useStyles();
  const { showRightBorder = true } = props;

  return (
    <Flex
      className={cx(styles.custom_anchor_tab_wrap, {
        [styles.custom_anchor_tab_border]: showRightBorder,
      })}
    >
      <Anchor
        offsetTop={-60}
        targetOffset={0}
        direction="vertical"
        {...props}
      />
    </Flex>
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    custom_anchor_tab_wrap: css`
      margin-right: 8px;
      padding: ${token.paddingSM}px ${token.paddingXS}px;
      background-color: ${token.colorWhite};

      .${prefixCls}-anchor {
        &::before {
          display: none;
        }
        .${prefixCls}-anchor-ink {
          display: none !important;
        }
        .${prefixCls}-anchor-link {
          margin-bottom: ${token.marginSM}px;
          padding: ${token.paddingXXS}px ${token.paddingMD}px !important;
        }
        .${prefixCls}-anchor-link-active {
          background-color: ${token.colorPrimaryBg};
          transition: background-color 0.5s ease;
        }
      }
    `,
    custom_anchor_tab_border: css`
      border-right: 1px solid ${token.colorBorder};
      padding: ${token.paddingSM}px ${token.paddingXS}px ${token.paddingSM}px 0;
    `,
  };
});
