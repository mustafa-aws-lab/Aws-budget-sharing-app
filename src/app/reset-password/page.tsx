import { AuthShell } from "../auth-hero";
import { RecoveryForm } from "../recovery-form";

export default function Page() {
  return (
    <AuthShell>
      <RecoveryForm reset />
    </AuthShell>
  );
}
