import ReceivableDetail from './components/ReceivableDetail';
import { EOperation } from './types';

function PreReceivableDetail() {
  return <ReceivableDetail detailType={EOperation.预收明细} />;
}

export default PreReceivableDetail;
