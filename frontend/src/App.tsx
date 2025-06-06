import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AppProviders from "./context/AppProviders";
import AuthGuard from "./components/AuthGuard";
import { Sidebar } from "./components/layout/Sidebar";
import ErrorBoundary from "./components/ErrorBoundary";
import { PublicRoutes } from "./routes/public";
import { PrivateRoutes } from "./routes/private";
import { Toaster } from "@/components/ui/sonner";

// Layout para páginas autenticadas com Sidebar
const AuthenticatedLayout = () => {
	const sidebarItems = [
		{
			name: "Clientes",
			path: "/customers",
		},
		{
			name: "Faturas",
			path: "/invoices",
		},
		{
			name: "Assinaturas",
			path: "/subscriptions",
		},
		{
			name: "Planos",
			path: "/plans",
		},
		{
			name: "Configurações",
			path: "/organization",
		},
	];

	return (
		<div className="flex h-screen">
			<Sidebar items={sidebarItems} />
			<main className="flex overflow-auto w-full bg-white ">
				<div className="flex-1 p-6">
					<Routes>{PrivateRoutes}</Routes>
				</div>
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
						{PublicRoutes}

						{/* Layout autenticado com rotas protegidas */}
						<Route
							path="*"
							element={
								<AuthGuard>
									<AuthenticatedLayout />
								</AuthGuard>
							}
						/>
					</Routes>
					<Toaster />
				</ErrorBoundary>
			</Router>
		</AppProviders>
	);
}

export default App;
