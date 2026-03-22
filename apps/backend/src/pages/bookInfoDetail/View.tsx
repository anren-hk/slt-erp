import { useTabSearchParams } from '@/store/system';
import { AddAndEditBase } from './AddAndEditBase';

export default function BookInfoView() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id');
  const reviewId = searchParams.get('reviewId');

  return <AddAndEditBase type="view" id={id} reviewId={reviewId} />;
}
