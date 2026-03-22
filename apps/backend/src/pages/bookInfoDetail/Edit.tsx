import { useTabSearchParams } from '@/store/system';
import { AddAndEditBase } from './AddAndEditBase';

export default function BookInfoEdit() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');

  return <AddAndEditBase type="edit" id={id} />;
}
