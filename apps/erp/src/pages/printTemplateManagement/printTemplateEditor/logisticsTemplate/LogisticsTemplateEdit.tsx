import { useTabSearchParams } from '@/store/system';
import { LogisticsTemplate } from './LogisticsTemplate';

const LogisticsTemplateEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <LogisticsTemplate type="edit" id={id} />;
};

export default LogisticsTemplateEdit;
