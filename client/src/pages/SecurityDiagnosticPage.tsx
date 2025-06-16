import { useTranslation } from 'react-i18next';
import SecurityDiagnostic from '@/components/SecurityDiagnostic';

export default function SecurityDiagnosticPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto py-8 px-4">
      <SecurityDiagnostic />
    </div>
  );
}