import { AddFinanceProjectModal } from '@/components/biz';
import { FinanceProjectType } from '@/components/biz/addFinanceProjectModal/types';
import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';

/**
 * 收入项目选择组件
 * @author situ
 */
export const IncomeProjectSelect = (props: ApiSelectProps) => {
  const { hasAuth } = useAuthProps({ authId: '95' });

  return (
    <ApiSelect
      {...props}
      extraNode={
        hasAuth ? (
          <AddFinanceProjectModal
            title="新增收入项目"
            projectType={FinanceProjectType.收入项目}
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增收入项目</Typography.Link>
            )}
          />
        ) : undefined
      }
    />
  );
};
