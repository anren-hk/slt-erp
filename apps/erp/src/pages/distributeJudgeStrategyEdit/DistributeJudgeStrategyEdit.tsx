import { useTabSearchParams } from '@/store/system';
import { DistributeJudgeStrategyForm } from '../distributeJudgeStrategyAdd/distributeJudgeStrategyForm/DistributeJudgeStrategyForm';

/**
 * @name 编辑分销判断策略
 */
const DistributeJudgeStrategyEdit = () => {
  const searchParams = useTabSearchParams();
  const id = searchParams.get('id') || '';

  return <DistributeJudgeStrategyForm type="edit" echoId={id} />;
};

export default DistributeJudgeStrategyEdit;
