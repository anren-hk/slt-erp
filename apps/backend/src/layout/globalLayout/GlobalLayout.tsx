import { Outlet } from 'react-router-dom';
import { useNavigateTab } from '@/hooks/useNavigateTab';

export default function GlobalLayout() {
  useNavigateTab();

  return <Outlet />;
}
