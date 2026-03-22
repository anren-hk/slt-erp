import type { PaginationProps } from '@slt/base-ui';
import {
  Button,
  Condition,
  Flex,
  Pagination,
  Typography,
  useDesignToken,
} from '@slt/base-ui';
import { twMerge } from 'tailwind-merge';

type Props = {
  selectedTotal: number;
  total?: number;
  /**
   * 是否展示已勾选多少条统计
   */
  showSelectedCount?: boolean;
  totalExtraNode?: React.ReactNode;
  showBorder: boolean;
  clearSelectedOnReset?: boolean;
  onReset?: () => void;
} & PaginationProps;

export const PaginationArea = (props: Props) => {
  const {
    total = 0,
    selectedTotal,
    showSelectedCount,
    totalExtraNode,
    showBorder,
    onChange,
    clearSelectedOnReset,
    onReset,
    onShowSizeChange,
    ...restProps
  } = props;

  const token = useDesignToken();

  return (
    <Flex
      justify={showSelectedCount ? 'space-between' : 'end'}
      style={{ backgroundColor: 'white' }}
      className={twMerge(
        'relative z-20 px-sm py-xxs',
        showBorder && 'border-t border-solid border-fill-secondary',
      )}
    >
      <Flex align="center" flex={1}>
        <Condition visible={showSelectedCount}>
          <Typography.Text>
            已勾选
            <Typography.Text style={{ color: token.colorPrimary }}>
              {selectedTotal}
            </Typography.Text>
            条
          </Typography.Text>
        </Condition>
        {totalExtraNode}
        {clearSelectedOnReset ? (
          <Button type="link" onClick={onReset}>
            重置
          </Button>
        ) : null}
      </Flex>
      <Flex>
        <Pagination
          size="small"
          total={total}
          showSizeChanger
          showQuickJumper
          defaultPageSize={20}
          pageSizeOptions={[20, 50, 100, 200, 500]}
          onChange={onChange}
          onShowSizeChange={onShowSizeChange}
          {...restProps}
        />
      </Flex>
    </Flex>
  );
};
