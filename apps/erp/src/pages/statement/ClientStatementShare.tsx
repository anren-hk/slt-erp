import { isMobileDevice } from '@slt/base-utils';
import { StatementInfo } from './components/statementInfo/StatementInfo';
import { StatementInfoH5 } from './components/statementInfoH5/StatementInfoH5';
import { ConfigProvider, managementSystemTheme } from '@slt/base-ui';
import { StatementInfoTypeEnum, StatementTypeEnum } from './types';

function ClientStatementShare() {
  const isMobile = isMobileDevice();
  if (isMobile) {
    return (
      <StatementInfoH5
        infoType={StatementInfoTypeEnum.分享}
        type={StatementTypeEnum.客户}
      />
    );
  }
  return (
    <ConfigProvider theme={managementSystemTheme}>
      <StatementInfo
        infoType={StatementInfoTypeEnum.分享}
        type={StatementTypeEnum.客户}
      />
    </ConfigProvider>
  );
}

export default ClientStatementShare;
