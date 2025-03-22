import React from "react";
import {
	BrowserRouter as Router,
	Routes,
	Route,
	Navigate,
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
import { ClientsPage } from "./pages/clients";
import { NewClientPage } from "./pages/clients/new";
import { ClientDetailPage } from "./pages/clients/[id]";
import { CustomersPage } from "./pages/customers";
import NotFoundPage from "./pages/NotFound";

// Error handling
import ErrorBoundary from "./components/ErrorBoundary";

// Layout para páginas autenticadas com Sidebar
const AuthenticatedLayout = ({ children }: { children: React.ReactNode }) => {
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
			name: "Área Protegida",
			path: "/protegido",
		},
		{
			name: "Teste de Tokens",
			path: "/token-test",
		},
		{
			name: "Testes de Auth",
			path: "/auth-test",
		},
		{
			name: "Pagamentos",
			path: "/payments",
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
			<main className="flex-1 overflow-auto">{children}</main>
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

						{/* Rotas que exigem autenticação */}
						<Route
							element={
								<AuthGuard>
									<AuthenticatedLayout>
										<Routes>
											<Route path="/auth-test" element={<AuthTestPage />} />
											<Route path="/protegido" element={<ProtectedPage />} />
											<Route path="/token-test" element={<TokenTestPage />} />
											<Route path="/clients" element={<ClientsPage />} />
											<Route path="/clients/new" element={<NewClientPage />} />
											<Route
												path="/clients/:id"
												element={<ClientDetailPage />}
											/>
											<Route path="/customers" element={<CustomersPage />} />
											<Route
												path="/"
												element={<Navigate to="/customers" replace />}
											/>
											<Route path="*" element={<NotFoundPage />} />
										</Routes>
									</AuthenticatedLayout>
								</AuthGuard>
							}
						></Route>
					</Routes>
				</ErrorBoundary>
			</Router>
		</AppProviders>
	);
}

export default App;
