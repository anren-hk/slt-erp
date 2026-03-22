import { useTabSearchParams } from '@/store/system';
import { CustomTemplate } from './CustomTemplate';

const CustomTemplateEdit = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <CustomTemplate type="edit" id={id} />;
};

export default CustomTemplateEdit;
