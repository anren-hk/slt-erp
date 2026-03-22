import { StatementList } from './components/StatementList';
import { StatementTypeEnum } from './types';

function SupplierStatement() {
  return <StatementList type={StatementTypeEnum.供应商} />;
}

export default SupplierStatement;
