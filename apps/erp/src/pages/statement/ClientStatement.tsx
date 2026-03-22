import { StatementList } from './components/StatementList';
import { StatementTypeEnum } from './types';

function ClientStatement() {
  return <StatementList type={StatementTypeEnum.客户} />;
}

export default ClientStatement;
