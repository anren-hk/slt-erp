import { useTabSearchParams } from '@/store/system';
import { AddAndEditBase } from './AddAndEditBase';

export default function BookInfoView() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');

  return <AddAndEditBase type="view" id={id} />;
}
