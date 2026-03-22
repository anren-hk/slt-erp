import { Segmented as AntdSegmented } from 'antd';
import { createStyles } from 'antd-style';
import type { SegmentedProps } from 'antd/lib';

export const CustomSegmented = (props: SegmentedProps) => {
  const { styles, cx } = useStyles();
  const { className, ...restProps } = props;

  return (
    <AntdSegmented
      {...restProps}
      className={cx(styles.custom_segmented, className)}
    />
  );
};

const useStyles = createStyles(({ css, token, prefixCls }) => {
  return {
    custom_segmented: css`
      &.${prefixCls}-segmented {
        .${prefixCls}-segmented-item-selected {
          .${prefixCls}-segmented-item-label {
            color: ${token.colorPrimary};
          }
        }
      }
    `,
  };
});
