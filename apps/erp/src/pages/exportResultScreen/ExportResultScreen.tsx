import { useIsActive } from '@/store/system';
import { usePageContext } from '@slt/base-ui';
import { ExportResultList } from '@slt/biz-ui';

export default function ExportResultScreen() {
  const { id } = usePageContext(); // 获取当前页面的 ID
  const isActive = useIsActive(id ?? ''); // 判断当前页面是否激活
  return <ExportResultList isActive={isActive} />;
}
