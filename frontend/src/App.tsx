import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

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
				<div className="flex h-screen bg-gray-100">
					{/* Sidebar */}
					<Sidebar items={sidebarItems} />

					{/* Conteúdo principal */}
					<div className="flex-1 flex flex-col overflow-hidden">
						<Routes>
							<Route path="/" element={<Navigate to="/clients" replace />} />
							<Route path="/clients" element={<ClientsPage />} />
							<Route path="/clients/new" element={<NewClientPage />} />
							<Route path="/clients/:id" element={<ClientDetailPage />} />
						</Routes>
					</div>
				</div>
			</ClientProvider>
		</BrowserRouter>
	);
}

export default App;
