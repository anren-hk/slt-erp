import { useTabSearch } from '@/store/system';
import CommonAuth from './components/CommonAuth';
import type { TabSearchParams } from './type';
import { VerificationTypeEnum } from '@slt/utils';

function EnterpriseRealNameAuth() {
  const { tabSearch } = useTabSearch();

  return tabSearch ? (
    <CommonAuth
      pageType={VerificationTypeEnum.企业实名}
      tabSearch={tabSearch as TabSearchParams}
    />
  ) : (
    <div className="h-full w-full bg-container pt-sm" />
  );
}

export default EnterpriseRealNameAuth;
