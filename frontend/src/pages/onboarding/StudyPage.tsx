import { Navigate } from 'react-router-dom';
import { paths } from '@/routes/paths';

export default function StudyPage() {
  return <Navigate to={paths.signupCampusEmail} replace />;
}
