import { ConfirmationPageContent } from '@components/confirmation-page-content';

export default function ConfirmAccountCreation() {
  return (
    <div id="confirm-account-creation-page">
      <ConfirmationPageContent
        title="Confirm Account Creation"
        description="Please click the button below to confirm and finish creating your account."
        buttonText="Confirm Account Creation"
        accountCreated={true}
      />
    </div>
  );
}
