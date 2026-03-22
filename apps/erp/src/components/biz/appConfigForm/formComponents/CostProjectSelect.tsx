import {
  ApiSelect,
  Typography,
  useAuthProps,
  type ApiSelectProps,
} from '@slt/base-ui';
import { AddFinanceProjectModal } from '../../addFinanceProjectModal/AddFinanceProjectModal';
import { FinanceProjectType } from '../../addFinanceProjectModal/types';

/**
 * 费用项目选择组件
 * @author situ
 */
export const CostProjectSelect = (props: ApiSelectProps) => {
  const { hasAuth } = useAuthProps({ authId: '102' });

  return (
    <ApiSelect
      {...props}
      extraNode={
        hasAuth ? (
          <AddFinanceProjectModal
            title="新增费用项目"
            projectType={FinanceProjectType.费用项目}
            trigger={(onClick) => (
              <Typography.Link onClick={onClick}>新增费用项目</Typography.Link>
            )}
          />
        ) : undefined
      }
    />
  );
};
