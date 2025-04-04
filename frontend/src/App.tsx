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
import EmailVerificationPage from "./pages/EmailVerificationPage";
import OrganizationCreatePage from "./pages/organization/create";
import OrganizationChoosePage from "./pages/organization/choose";

// Layouts
import { Sidebar } from "./components/layout/Sidebar";

// Pages
import { NewCustomerPage } from "./pages/customers/new";
import { CustomerDetailPage } from "./pages/customers/[id]";
import { CustomersPage } from "./pages/customers";
import InvoicesPage from "./pages/invoices";
import InvoiceListPage from "./pages/invoices/list";
import NewInvoicePage from "./pages/invoices/new";
import InvoiceReportsPage from "./pages/invoices/reports";
import SubscriptionsPage from "./pages/subscriptions";
import PlansPage from "./pages/plans";
import { OrganizationsPage } from "./pages/organization";
import NotFoundPage from "./pages/NotFound";

// Error handling
import ErrorBoundary from "./components/ErrorBoundary";

// Layout para páginas autenticadas com Sidebar
const AuthenticatedLayout = () => {
	// Itens do menu lateral
	const sidebarItems = [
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
			path: "/organization",
		},
	];

	return (
		<div className="flex h-screen">
			{/* Sidebar */}
			<Sidebar items={sidebarItems} />

			{/* Conteúdo principal */}
			<main className="flex overflow-auto w-full shadow-[-8px_0_20px_-10px_rgba(0,0,0,0.15)]">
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
						<Route path="/auth/validate" element={<EmailVerificationPage />} />
						<Route
							path="/organization/create"
							element={<OrganizationCreatePage />}
						/>
						<Route
							path="/organization/choose"
							element={<OrganizationChoosePage />}
						/>

						{/* Layout autenticado com rotas protegidas */}
						<Route
							element={
								<AuthGuard>
									<AuthenticatedLayout />
								</AuthGuard>
							}
						>
							<Route index element={<Navigate to="customers" replace />} />

							{/* Rotas de customers */}
							<Route path="customers" element={<CustomersPage />} />
							<Route path="customers/new" element={<NewCustomerPage />} />
							<Route path="customers/:id" element={<CustomerDetailPage />} />

							{/* Rotas de invoices */}
							<Route path="invoices" element={<InvoicesPage />} />
							<Route path="invoices/list" element={<InvoiceListPage />} />
							<Route path="invoices/new" element={<NewInvoicePage />} />
							<Route path="invoices/reports" element={<InvoiceReportsPage />} />

							{/* Rotas de subscriptions e plans */}
							<Route path="subscriptions" element={<SubscriptionsPage />} />
							<Route path="plans" element={<PlansPage />} />

							{/* Rotas de configurações */}
							<Route path="/organization" element={<OrganizationsPage />} />
							<Route path="/profile" element={<div>Perfil</div>} />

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
