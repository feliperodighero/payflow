import { Route } from "react-router-dom";

// Auth Pages
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage";
import EmailVerificationPage from "@/pages/auth/EmailVerificationPage";
import AcceptInvitationPage from "@/pages/auth/AcceptInvitationPage";
import OAuthCallbackPage from "@/pages/auth/OAuthCallbackPage";
import OrganizationCreatePage from "@/pages/organization/create";
import OrganizationChoosePage from "@/pages/organization/choose";

export const PublicRoutes = [
	<Route key="login" path="/login" element={<LoginPage />} />,
	<Route key="register" path="/register" element={<RegisterPage />} />,
	<Route
		key="forgot-password"
		path="/forgot-password"
		element={<ForgotPasswordPage />}
	/>,
	<Route
		key="reset-password"
		path="/reset-password"
		element={<ResetPasswordPage />}
	/>,
	<Route
		key="validate-email"
		path="/auth/validate"
		element={<EmailVerificationPage />}
	/>,
	<Route
		key="accept-invitation"
		path="/auth/accept-invitation"
		element={<AcceptInvitationPage />}
	/>,
	<Route
		key="oauth-callback"
		path="/auth/callback"
		element={<OAuthCallbackPage />}
	/>,
	<Route
		key="org-create"
		path="/organization/create"
		element={<OrganizationCreatePage />}
	/>,
	<Route
		key="org-choose"
		path="/organization/choose"
		element={<OrganizationChoosePage />}
	/>,
];
