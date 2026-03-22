import { Typography } from 'antd';
import { createStyles } from 'antd-style';
import { clsx } from 'clsx';
import type { TypographyListUIProps } from './List.types';
import { defaultIndexMarginRight } from './constants';

const useStyles = createStyles(({ token }) => ({
  listItem: {
    display: 'flex',
  },
  listItemIndexed: {
    display: 'inline-block',
    overflow: 'hidden',
    textAlign: 'right',
  },
  listItemContent: {
    flex: 1,
  },
}));

const { Text } = Typography;

export const ListUI = (props: TypographyListUIProps) => {
  const {
    renderListConfig,
    className,
    style,
    rowClassName,
    strong = false,
    textType,
    italic,
    disabled,
  } = props;
  const { styles } = useStyles();

  return (
    <Text
      className={clsx('', className)}
      style={style}
      type={textType}
      strong={strong}
      italic={italic}
      disabled={disabled}
    >
      {renderListConfig.map((config) => {
        const { key, indexedNode, contentNode, indexedNodeWidth } = config;

        return (
          <div className={clsx(styles.listItem, rowClassName)} key={key}>
            <div
              style={{
                width: indexedNodeWidth,
                marginRight: defaultIndexMarginRight,
              }}
              className={styles.listItemIndexed}
            >
              {indexedNode}
            </div>

            <div className={styles.listItemContent}>{contentNode}</div>
          </div>
        );
      })}
    </Text>
  );
};
