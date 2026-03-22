import { useTabSearchParams } from '@/store/system';
import { FareCostForm } from './components/FareCostForm';

export default function FareCostEdit() {
  const searchParams = useTabSearchParams();

  const id = searchParams.get('id') || undefined;

  return <FareCostForm type="edit" id={id} />;
}
