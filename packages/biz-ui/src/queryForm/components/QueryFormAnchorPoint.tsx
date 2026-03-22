import { useMemo, type ReactNode } from 'react';
import { createStyles } from 'antd-style';
import { CheckCircleOutlined, Flex, Popover } from '@slt/base-ui';
import type { FormItemInfoListDTO } from '../QueryForm.types';

type QueryFormAnchorPointProps = {
  children: ReactNode;
  visible: boolean;
  formItemInfoList: FormItemInfoListDTO[];
  onOpenChange: (visible: boolean) => void;
  onScrollToField: (name: string) => void;
};

/**查询条件锚点 */
export const QueryFormAnchorPoint = (props: QueryFormAnchorPointProps) => {
  const { children, visible, formItemInfoList, onOpenChange, onScrollToField } =
    props;
  const { styles } = useStyles();

  const popoverContent = useMemo(() => {
    return (
      <Flex
        vertical
        className="w-[140px] overflow-auto"
        style={{ maxHeight: 'calc(100vh - 140px)' }}
      >
        {formItemInfoList.map((item) => (
          <Flex
            key={item.name}
            className="cursor-pointer px-sm py-xxs hover:rounded-xs hover:bg-primary-bg hover:text-primary"
            align="justify-between"
            onClick={() => onScrollToField(item.name)}
          >
            <span className="flex-1" title={item.label}>
              {item.label}
            </span>
            {!item.isEmpty ? (
              <CheckCircleOutlined className="pl-xs text-primary" />
            ) : null}
          </Flex>
        ))}
      </Flex>
    );
  }, [formItemInfoList, onScrollToField]);

  return (
    <Popover
      content={popoverContent}
      trigger="click"
      placement="right"
      open={visible}
      onOpenChange={() => onOpenChange(false)}
      overlayClassName={styles.popover_custom}
      align={{
        offset: [0],
      }}
    >
      {children}
    </Popover>
  );
};

const useStyles = createStyles(({ css }) => ({
  popover_custom: css`
    .ant-popover-inner {
      padding: 4px;
    }
    .ant-popover-arrow {
      display: none;
    }
  `,
}));
