import { useTabSearch, useTabSearchParams } from '@/store/system';
import SalesTargetSetting from './SalesTargetSetting';

function SalesTargetSettingAdd() {
  const searchParams = useTabSearchParams();
  const { tabSearch } = useTabSearch<{ isCopy?: boolean }>();
  const salesTargetId = searchParams.get('salesTargetId') ?? '';

  return (
    <SalesTargetSetting
      type="Add"
      id={salesTargetId}
      isCopy={tabSearch?.isCopy}
    />
  );
}

export default SalesTargetSettingAdd;
