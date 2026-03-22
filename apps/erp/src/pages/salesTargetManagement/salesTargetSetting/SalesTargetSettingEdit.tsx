import { useTabSearchParams } from '@/store/system';
import SalesTargetSetting from './SalesTargetSetting';

function SalesTargetSettingEdit() {
  const searchParams = useTabSearchParams();
  const salesTargetId = searchParams.get('salesTargetId') ?? '';
  return <SalesTargetSetting type="Edit" id={salesTargetId} />;
}

export default SalesTargetSettingEdit;
