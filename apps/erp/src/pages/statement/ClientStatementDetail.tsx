import { StatementInfo } from './components/statementInfo/StatementInfo';
import { StatementInfoTypeEnum, StatementTypeEnum } from './types';

function ClientStatementDetail() {
  return (
    <StatementInfo
      infoType={StatementInfoTypeEnum.详情}
      type={StatementTypeEnum.客户}
    />
  );
}

export default ClientStatementDetail;
