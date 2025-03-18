import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Context
import { ClientProvider } from "./contexts/ClientContext";

// Layouts
import { Sidebar } from "./components/layout/Sidebar";

// Pages
import { ClientsPage } from "./pages/clients";
import { NewClientPage } from "./pages/clients/new";
import { ClientDetailPage } from "./pages/clients/[id]";

function App() {
	// Itens do menu lateral
	const sidebarItems = [
		{
			name: "Dashboard",
			path: "/dashboard",
		},
		{
			name: "Clientes",
			path: "/clients",
		},
		{
			name: "Pagamentos",
			path: "/payments",
		},
		{
			name: "Relatórios",
			path: "/reports",
		},
	];

	return (
		<BrowserRouter>
			<ClientProvider>
				<div className="flex h-screen">
					{/* Sidebar */}
					<Sidebar items={sidebarItems} />

					{/* Conteúdo principal */}
					<main className="flex-1 overflow-auto">
						<Routes>
							<Route path="/" element={<Navigate to="/clients" replace />} />
							<Route path="/clients" element={<ClientsPage />} />
							<Route path="/clients/new" element={<NewClientPage />} />
							<Route path="/clients/:id" element={<ClientDetailPage />} />
						</Routes>
					</main>
				</div>
			</ClientProvider>
		</BrowserRouter>
	);
}

export default App;
