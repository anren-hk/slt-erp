import { useTabSearchParams } from '@/store/system';
import { CustomTemplate } from './CustomTemplate';

const CustomTemplateAdd = () => {
  const params = useTabSearchParams();
  const id = params.get('id') || undefined;
  return <CustomTemplate type="add" id={id} />;
};

export default CustomTemplateAdd;
