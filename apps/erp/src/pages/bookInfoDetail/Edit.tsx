import { AddAndEditBase } from './AddAndEditBase';
import { useTabSearchParams } from '@/store/system';

export default function BookInfoEdit() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');

  return <AddAndEditBase type="edit" id={id} />;
}
