import { useTabSearchParams } from '@/store/system';
import { PromotionStrategyDetailContent } from './PromotionStrategyDetailContent';

/**
 * @description 复制促销规则页面
 * @author anye
 * @date 2024-11-01
 */
const PromotionStrategyAddScreen = () => {
  const pageSearch = useTabSearchParams();
  const ruleId = pageSearch.get('id') || undefined;

  return <PromotionStrategyDetailContent ruleId={ruleId} type="copy" />;
};

export default PromotionStrategyAddScreen;
