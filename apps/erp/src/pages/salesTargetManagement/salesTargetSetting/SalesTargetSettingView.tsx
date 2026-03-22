import { useTabSearchParams } from '@/store/system';
import SalesTargetSetting from './SalesTargetSetting';

function SalesTargetSettingView() {
  const searchParams = useTabSearchParams();
  const salesTargetId = searchParams.get('salesTargetId') ?? '';
  return <SalesTargetSetting type="View" id={salesTargetId} />;
}

export default SalesTargetSettingView;
