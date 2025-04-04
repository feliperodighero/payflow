import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
	Users,
	LayoutDashboard,
	CreditCard,
	Settings,
	Plus,
	Receipt,
	Repeat,
	Package,
	Building,
	UserRound,
	CreditCard as CardIcon,
} from "lucide-react";
import UserMenu from "./UserMenu";

// Adicionando estilos para os pseudo-elementos
const sidebarStyles = `
	.active-sidebar-item::before {
		content: "";
		position: absolute;
		right: 0;
		top: -10px;
		width: 10px;
		height: 10px;
		background-color: transparent;
		border-bottom-right-radius: 10px;
		box-shadow: 5px 5px 0 5px #F5F6FA;
		z-index: 1;
	}

	.active-sidebar-item::after {
		content: "";
		position: absolute;
		right: 0;
		bottom: -10px;
		width: 10px;
		height: 10px;
		background-color: transparent;
		border-top-right-radius: 10px;
		box-shadow: 5px -5px 0 5px #F5F6FA;
		z-index: 1;
	}
`;

// Mapeamento de rotas secundárias para seus pais
const routeParentMap: Record<string, string> = {
	"/subscriptions": "/invoices",
	"/plans": "/invoices",
	"/profile": "/organization",
	"/billing": "/organization",
};

interface SidebarItem {
	name: string;
	path: string;
	icon?: React.ReactNode;
	subRoutes?: {
		name: string;
		path: string;
		primary?: boolean;
	}[];
}

interface SidebarProps {
	items: SidebarItem[];
}

export function Sidebar({ items }: SidebarProps) {
	const location = useLocation();

	// Mapeando ícones para os itens do menu
	const getIcon = (name: string) => {
		switch (name.toLowerCase()) {
			case "dashboard":
				return <LayoutDashboard size={24} />;
			case "clientes":
			case "customers":
				return <Users size={24} />;
			case "pagamentos":
				return <CreditCard size={24} />;
			case "configurações":
				return <Settings size={24} />;
			default:
				return null;
		}
	};

	// Encontra o item ativo baseado na rota atual, considerando o mapeamento de rotas secundárias
	const getActiveParentPath = (path: string) => {
		// Verifica se a rota atual está no mapeamento de rotas secundárias
		for (const [childPath, parentPath] of Object.entries(routeParentMap)) {
			if (path.startsWith(childPath)) {
				return parentPath;
			}
		}
		return path;
	};

	const activeParentPath = getActiveParentPath(location.pathname);
	const activeItem = items.find((item) =>
		activeParentPath.startsWith(item.path)
	);

	return (
		<>
			{/* Estilo injetado para pseudo-elementos */}
			<style>{sidebarStyles}</style>
			<div className="flex h-screen ">
				{/* Barra lateral principal */}
				<div className="h-screen w-[72px] flex justify-center flex-col bg-white border-gray-200">
					<div className="p-3">
						<div className="w-12 h-12 flex items-center justify-center transition-all cursor-pointer mb-2">
							<img
								src={"payflow-new-logo.svg"}
								alt="PayFlow"
								className="w-9 h-9"
							/>
						</div>
					</div>

					<nav className="flex-1 relative">
						{items.map((item) => {
							// Verifica se este item é o ativo, considerando o mapeamento de rotas secundárias
							const isActive = activeParentPath.startsWith(item.path);
							const icon = getIcon(item.name);

							return (
								<Link
									key={item.path}
									to={item.path}
									className={`
										relative group flex items-center justify-center w-18 h-16 mb-2
										hover:rounded-lg transition-all 
										${
											isActive
												? "bg-[#F5F6FA] text-[--n-active] font-semibold active-sidebar-item"
												: "text-[--texto-nivel-2]    hover:text-[--texto]"
										}
									`}
								>
									{icon && <span>{icon}</span>}
									<div className="absolute left-[72px]  scale-0 hover:w-9 hover:h-9 group-hover:scale-100 origin-left transition-transform bg-gray-900 text-white text-sm py-2 px-3 rounded-md whitespace-nowrap z-50">
										{item.name}
									</div>
									{isActive && (
										<div className="absolute left-0 w-1 h-8 rounded-r-full bg-[--n-active]" />
									)}
								</Link>
							);
						})}
					</nav>

					<div className="flex items-center justify-center pb-3 mt-auto">
						<UserMenu />
					</div>
				</div>

				{/* Segunda barra lateral (contextual) */}
				{activeItem && (
					<div className="h-screen w-[200px] flex flex-col bg-[#F5F6FA] border-gray-200">
						<div className="p-4">
							{/* Botão New baseado no contexto */}
							{activeItem.name === "Clientes" ||
							activeItem.name === "Customers" ? (
								<Link
									to="/customers/new"
									className="flex items-center justify-center w-full px-4 py-2 bg-[--n-active] text-white rounded-lg transition-colors"
								>
									<Plus size={20} className="mr-2" />
									<span>Novo Cliente</span>
								</Link>
							) : activeItem.name === "Pagamentos" ? (
								<Link
									to="/invoices/new"
									className="flex items-center justify-center w-full px-4 py-2 bg-[--n-active] text-white rounded-lg transition-colors"
								>
									<Plus size={20} className="mr-2" />
									<span>Nova Fatura</span>
								</Link>
							) : null}
						</div>

						<nav className="flex-1 px-3">
							{/* Links específicos para Pagamentos */}
							{activeItem.name === "Pagamentos" && (
								<>
									<Link
										to="/invoices"
										className={`
											flex items-center px-4 py-2 mb-1 rounded-md transition-colors
											${
												location.pathname.startsWith("/invoices")
													? "bg-white text-[--n-active] font-medium"
													: "text-[--texto-nivel-2] hover:bg-white hover:text-[--texto]"
											}
										`}
									>
										<Receipt size={18} className="mr-2" />
										Faturas
									</Link>
									<Link
										to="/subscriptions"
										className={`
											flex items-center px-4 py-2 mb-1 rounded-md transition-colors
											${
												location.pathname.startsWith("/subscriptions")
													? "bg-white text-[--n-active] font-medium"
													: "text-[--texto-nivel-2] hover:bg-white hover:text-[--texto]"
											}
										`}
									>
										<Repeat size={18} className="mr-2" />
										Assinaturas
									</Link>
									<Link
										to="/plans"
										className={`
											flex items-center px-4 py-2 mb-1 rounded-md transition-colors
											${
												location.pathname.startsWith("/plans")
													? "bg-white text-[--n-active] font-medium"
													: "text-[--texto-nivel-2] hover:bg-white hover:text-[--texto]"
											}
										`}
									>
										<Package size={18} className="mr-2" />
										Planos
									</Link>
								</>
							)}

							{/* Links específicos para Configurações */}
							{activeItem.name === "Configurações" && (
								<>
									<Link
										to="/organization"
										className={`
											flex items-center px-4 py-2 mb-1 rounded-md transition-colors
											${
												location.pathname.startsWith("/organization")
													? "bg-white text-[--n-active] font-medium"
													: "text-[--texto-nivel-2] hover:bg-white hover:text-[--texto]"
											}
										`}
									>
										<Building size={18} className="mr-2" />
										Organização
									</Link>
									<Link
										to="/profile"
										className={`
											flex items-center px-4 py-2 mb-1 rounded-md transition-colors
											${
												location.pathname.startsWith("/profile")
													? "bg-white text-[--n-active] font-medium"
													: "text-[--texto-nivel-2] hover:bg-white hover:text-[--texto]"
											}
										`}
									>
										<UserRound size={18} className="mr-2" />
										Perfil
									</Link>
								</>
							)}
						</nav>
					</div>
				)}
			</div>
		</>
	);
}

export default Sidebar;
