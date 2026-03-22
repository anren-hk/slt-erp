import { useTabSearchParams } from '@/store/system';
import { LogisticsTemplate } from './LogisticsTemplate';

const LogisticsTemplateAdd = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <LogisticsTemplate type="add" id={id} />;
};

export default LogisticsTemplateAdd;
