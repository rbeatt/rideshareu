import { JoinRequestStatus } from '@lib/types/join-request';

export const Notifications = {
  GENERAL: {
    FETCH_ERROR:
      'We encountered an issue while loading your data. Please refresh the page or try again later.',
  },
  PROFILE: {
    FETCH_ERROR_NO_USER_ID:
      "We couldn't retrieve your user ID. Please refresh the page and try again. If the problem continues, contact support for assistance.",
    FETCH_ERROR:
      "We couldn't fetch your profile details. Please refresh the page or contact support if the issue persists.",
    UPDATE_SUCCESS:
      'Your profile was successfully updated. Your changes are now saved.',
    UPDATE_ERROR:
      "We couldn't update your profile at this time. Please try again or contact support if the issue persists.",
    CREATE_SUCCESS:
      'Your profile has been successfully created! You can now personalise your experience and start using all features',
    CREATE_ERROR:
      "We couldn't create your profile. Please try again later or contact support if the issue persists.",
    CREATE_ERROR_NO_USER_ID:
      "We couldn't create your profile because we couldn't retrieve your user ID. Please refresh the page and try again or contact support if the problem continues",
    AVATAR_SUCCESS:
      'Your avatar was successfully updated. Please allow a few minutes for this change to come into effect',
    AVATAR_FAILURE:
      "We couldn't update you avatar at this time. Please try again or contact support if the issue persists.",
    FOLLOW_SUCCESS: (name: string) => `You have successfully followed ${name}`,
    UNFOLLOW_SUCCESS: (name: string) =>
      `You have successfully unfollowed ${name}`,
    FOLLOW_ERROR:
      'There was an error following or unfollowing this user, please try again',
  },
  COMMUTE: {
    CREATE_SUCCESS:
      'Your new ride has been created successfully! Fellow students can now view and join your ride. You are being redirected to your dashboard shortly.',
    COMMUTE_BLANK_ERROR: 'Please ensure all fields are filled in and try again',
    COMMUTE_CAR_SEATS_ERROR:
      'Please ensure available seats is 5 or less for car commute',
    CREATE_ERROR:
      "We couldn't create your ride at this time. Please check your inputs and try again.",
    CREATE_NO_PAYMENT_METHOD:
      'A valid payment method is required to create a car commute. Please add one via your profile settings before proceeding.',
    CANCEL_SUCCESS:
      'Your ride has been cancelled successfully. The availability is updated.',
    CANCEL_ERROR:
      "We couldn't cancel your ride. Please try again or check if the ride is already completed.",
    UPDATE_SUCCESS: 'Your ride details have been successfully updated.',
    UPDATE_ERROR:
      "We couldn't update your ride details. Please ensure all information is correct and try again.",
    SENT_COMMUTE_ERROR: 'Commute with link not found',
    COPY_COMMUTE_ERROR: 'Failed to copy commute link.',
    COPY_COMMUTE_SUCCESS: 'Commute link copied to clipboard!',
    TIME_ERROR: 'Please select a time that is at least one hour from now.',
    COMMUTE_SEATS_ERROR:
      'Please ensure available seats is 10 or less for your commute',
  },
  AUTH: {
    MISSING_CONFIRMATION_URL:
      'The confirmation link is missing or invalid. Please ensure you are using the correct link from your email.',
    PASSWORD_RESET_SUCCESS:
      "We've sent password reset instructions to your email. Please check your inbox and follow the steps.",
    PASSWORD_RESET_ERROR:
      "We couldn't send password reset instructions. Please check the email address and try again.",
    SIGN_IN_SUCCESS: (name: string) =>
      `Welcome back ${name}! Redirecting to your dashboard.`,
    SIGN_IN_SUCCESS_RESET_PASSWORD: `Welcome back! Redirecting to reset your password.`,
    SIGN_IN_SUCCESS_NO_PROFILE:
      "Welcome to RideShareU! It looks like you haven't set up your profile yet. Let's get started by creating your user profile to personalise your experience.",
    SIGN_IN_ERROR:
      "We couldn't sign you in. Please check your credentials and try again.",
    PASSWORD_CHANGE_SUCCESS: 'Your password has been changed successfully.',
    PASSWORD_CHANGE_ERROR:
      "We couldn't change your password. Please try again.",
    EMAIL_CHANGE_SUCCESS: 'Your email has been changed successfully.',
    EMAIL_CHANGE_ERROR:
      "We couldn't change your email. Please make sure it is a valid UK university email and try again.",
    FORGOT_PASSWORD_CHANGE_SUCCESS:
      'Your password has been reset successfully. You will be redirected to the dashboard shortly.',
    FORGOT_PASSWORD_CHANGE_ERROR:
      "We couldn't reset your password. Please try again or request a new reset link.",
    INVALID_TOKEN:
      'The OTP link is invalid or expired. Please request a new OTP link.',
    SIGN_UP_SUCCESS:
      'Your account has been created! Please check your email for verification instructions.',
    SIGN_UP_ERROR:
      "We couldn't create your account at this time. Please try again or contact support if the issue persists.",
    PASSWORDS_NO_MATCH:
      'The passwords you entered do not match. Please double-check and try again.',
    PASSWORD_INVALID:
      'Invalid Password: Your password must be longer than 8 characters. Please choose a password with at least 8 characters.',
    EMAIL_INVALID:
      'Invalid Email: Please ensure your email address is a valid university email ending with "@.ac.uk".',
    EMAIL_EXISTS:
      'Email Already Registered: The email address you entered is already associated with an existing account. Please use a different email or log in instead.',
    SET_SESSION_ERROR:
      "We couldn't establish a session. Please try signing in again, or contact support if the issue persists.",
    SIGN_OUT_SUCCESS: "You've been signed out successfully. See you next time!",
    SIGN_OUT_ERROR:
      "We couldn't sign you out. Please try again, and if the issue persists, contact support for assistance.",
  },
  START_LOCATION: {
    FETCH_ERROR:
      "We couldn't load start locations. Please check your network connection and try again.",
  },
  JOIN_REQUEST: {
    ORGANISER_NEW_JOIN_REQUEST:
      'A new join request has been created for your commute.',
    FETCH_ERROR:
      "We couldn't load your join requests at the moment. Please check your connection and try again, or contact support if the issue persists.",
    CREATE_SUCCESS:
      'Your join request has been sent successfully! The ride owner will review your request shortly.',
    CREATE_ERROR:
      "We couldn't send your join request because the ride may have already started, been cancelled, or is full. Rest assured, you won't be charged. Please try selecting another ride.",
    CHANGE_STATUS_SUCCESS: (status: JoinRequestStatus) =>
      `The join request status has been updated to "${status}".`,
    CHANGE_STATUS_ERROR:
      "We couldn't update the join request status. Please try again later, or contact support if the issue persists.",
  },
  EMAIL: {
    SEND_SUCCESS:
      'Your email has been sent successfully! The recipient will get this email shortly!',
    SEND_FAILURE: `We couldn't send your email. Please check your connection and try again, or contact support if the issue persists.`,
  },
  EMERGENCY_CONTACTS: {
    ERROR:
      'To send an email to your emergency contact, please ensure that you have updated your account with the required information',
    CREATE_ERROR: 'Please complete all emergency contact fields.',
  },
  MESSAGES: {
    NEW_MESSAGE: 'You have received a new message.',
    READ_CONVERSATION_ERROR: 'Failed to mark conversation as read.',
    INVALID_FILE_TO_UPLOAD:
      'Invalid file selected. Please choose a valid image file.',
    UPLOAD_IMAGE_ERROR:
      'Failed to upload image. Please check your connection or try again later.',
    DOWNLOAD_IMAGE_ERROR:
      'Failed to download image. Please check your connection or try again later.',
    FETCH_CONVERSATIONS_ERROR:
      'We encountered an error while loading your conversations. Please refresh the page or try again later.',
    LOAD_MORE_CONVERSATIONS_ERROR:
      'We encountered an error while loading additional conversations. Please try again later.',
    FETCH_MESSAGES_ERROR:
      'We encountered an error while loading messages for this conversation. Please refresh the page or try again later.',
    LOAD_MORE_MESSAGES_ERROR:
      'We encountered an error while loading more messages. Please try again later.',
    CREATE_CONVERSATION_ERROR:
      "We couldn't create a new conversation. Please try again later.",
  },
  PAYMENT: {
    SETUP_SUCCESS:
      "Your payment method has been successfully set up. You're all set for future payments!",
    SETUP_FAILED:
      'We couldn’t complete your payment setup. Please try again or use a different payment method.',
    SETUP_INITIATION_FAILED:
      "We couldn't initiate your payment setup. Please try again or contact support if the issue persists.",
    SETUP_REDIRECT:
      "You're being redirected to Stripe to securely set up your payment method. Please don’t close this window.",
    PAYMENT_METHOD_ON_FILE:
      'You already have a saved payment method. You’ll be charged automatically after the ride is completed.',
    PAYMENT_SUCCESS: (amount: number) =>
      `Your payment of £${amount} for your commute has been successfully processed. Thank you for your payment!`,
    PAYMENT_FAILED: (amount: number) =>
      `Oops! Your payment of £${amount} could not be processed. Please check your payment details and try again. If the issue persists, contact support.`,
  },
  RATING: {
    CREATE_RATING_SUCCESS:
      'Thank you! Your rating has been submitted successfully.',
    CREATE_RATING_FAILED:
      'We couldn’t submit your rating. Please try again later.',
  },
};

export default Notifications;
