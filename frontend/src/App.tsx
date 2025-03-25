import React from "react";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Navigate,
	Outlet,
} from "react-router-dom";
import AppProviders from "./context/AppProviders";
import AuthGuard from "./components/AuthGuard";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AuthTestPage from "./pages/AuthTest";
import ProtectedPage from "./pages/ProtectedPage";
import TokenTestPage from "./pages/TokenTestPage";
import EmailVerificationPage from "./pages/EmailVerificationPage";

// Layouts
import { Sidebar } from "./components/layout/Sidebar";

// Pages
import { NewClientPage } from "./pages/clients/new";
import { ClientDetailPage } from "./pages/clients/[id]";
import { CustomersPage } from "./pages/customers";
import NotFoundPage from "./pages/NotFound";

// Error handling
import ErrorBoundary from "./components/ErrorBoundary";

// Layout para páginas autenticadas com Sidebar
const AuthenticatedLayout = () => {
	// Itens do menu lateral
	const sidebarItems = [
		{
			name: "Dashboard",
			path: "/dashboard",
		},
		{
			name: "Clientes",
			path: "/customers",
		},
		{
			name: "Pagamentos",
			path: "/invoices",
		},
		{
			name: "Configurações",
			path: "/settings",
		},
	];

	return (
		<div className="flex h-screen">
			{/* Sidebar */}
			<Sidebar items={sidebarItems} />

			{/* Conteúdo principal */}
			<main className="flex-1 overflow-auto">
				<Outlet />
			</main>
		</div>
	);
};

function App() {
	return (
		<AppProviders>
			<Router>
				<ErrorBoundary>
					<Routes>
						{/* Rotas públicas */}
						<Route path="/login" element={<LoginPage />} />
						<Route path="/register" element={<RegisterPage />} />
						<Route path="/forgot-password" element={<ForgotPasswordPage />} />
						<Route path="/reset-password" element={<ResetPasswordPage />} />
						<Route path="/verify-email" element={<EmailVerificationPage />} />

						{/* Layout autenticado com rotas protegidas */}
						<Route
							element={
								<AuthGuard>
									<AuthenticatedLayout />
								</AuthGuard>
							}
						>
							<Route index element={<Navigate to="/customers" replace />} />

							{/* Rotas de customers */}
							<Route path="customers" element={<CustomersPage />} />
							<Route path="customers/new" element={<NewClientPage />} />
							<Route path="customers/:id" element={<ClientDetailPage />} />

							{/* Rotas adicionais protegidas */}
							<Route path="protegido" element={<ProtectedPage />} />
							<Route path="token-test" element={<TokenTestPage />} />
							<Route path="auth-test" element={<AuthTestPage />} />

							{/* Página 404 para rotas não encontradas */}
							<Route path="*" element={<NotFoundPage />} />
						</Route>
					</Routes>
				</ErrorBoundary>
			</Router>
		</AppProviders>
	);
}

export default App;
