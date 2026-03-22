import { StatementInfo } from './components/statementInfo/StatementInfo';
import { StatementInfoTypeEnum, StatementTypeEnum } from './types';

function SupplierStatementDetail() {
  return (
    <StatementInfo
      infoType={StatementInfoTypeEnum.详情}
      type={StatementTypeEnum.供应商}
    />
  );
}

export default SupplierStatementDetail;
