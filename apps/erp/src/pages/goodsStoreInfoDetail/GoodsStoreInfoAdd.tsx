import { useTabSearchParams } from '@/store/system';
import { GoodsStoreInfoTabs } from './components/GoodsStoreInfoTabs';

export default function GoodsStoreInfoAdd() {
  const params = useTabSearchParams();
  const copyId = params.get('copyId') || undefined;

  return <GoodsStoreInfoTabs type="add" copyId={copyId} />;
}
