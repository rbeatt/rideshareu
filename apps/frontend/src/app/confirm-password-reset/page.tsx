import { ConfirmationPageContent } from '@components/confirmation-page-content';

export default function ConfirmPasswordReset() {
  return (
    <div id="confirm-password-reset-page">
      <ConfirmationPageContent
        title="Confirm Password Recovery"
        description="Please click the button below to confirm and proceed to reset your password."
        buttonText="Confirm Password Recovery"
        accountCreated={false}
      />
    </div>
  );
}
