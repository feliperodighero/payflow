import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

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

// Context agora é incluído através do AppProviders em main.tsx

function App() {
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
			path: "/payments",
		},
		{
			name: "Configurações",
			path: "/settings",
		},
	];

	return (
		<BrowserRouter>
			<ErrorBoundary>
				<div className="flex h-screen">
					{/* Sidebar */}
					<Sidebar items={sidebarItems} />

					{/* Conteúdo principal */}
					<main className="flex-1 overflow-auto">
						<Routes>
							<Route path="/" element={<Navigate to="/customers" replace />} />
							<Route path="/clients" element={<ClientsPage />} />
							<Route path="/clients/new" element={<NewClientPage />} />
							<Route path="/clients/:id" element={<ClientDetailPage />} />

							<Route path="/customers" element={<CustomersPage />} />

							{/* Rota 404 - deve ser a última */}
							<Route path="*" element={<NotFoundPage />} />
						</Routes>
					</main>
				</div>
			</ErrorBoundary>
		</BrowserRouter>
	);
}

export default App;
