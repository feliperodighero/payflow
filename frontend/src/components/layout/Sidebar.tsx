import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
	Users,
	LayoutDashboard,
	CreditCard,
	Settings,
	Receipt,
	Repeat,
	Package,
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
		box-shadow: 5px 5px 0 5px #FFF;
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
		box-shadow: 5px -5px 0 5px #FFF;
		z-index: 1;
	}
`;

interface SidebarItem {
	name: string;
	path: string;
	icon?: React.ReactNode;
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
			case "faturas":
				return <Receipt size={24} />;
			case "assinaturas":
				return <Repeat size={24} />;
			case "planos":
				return <Package size={24} />;
			default:
				return null;
		}
	};

	return (
		<>
			{/* Estilo injetado para pseudo-elementos */}
			<style>{sidebarStyles}</style>
			<div className="flex h-screen">
				{/* Barra lateral principal */}
				<div className="h-screen w-[72px] flex justify-center flex-col bg-[#EBECF3] border-gray-200">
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
							const isActive = location.pathname.startsWith(item.path);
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
												? "bg-white  text-[--n-active] font-semibold active-sidebar-item shadow-[-8px_0_20px_-10px_rgba(0,0,0,0.15)] "
												: "text-[--texto-nivel-2] hover:text-[--texto]"
										}
									`}
								>
									{icon && <span>{icon}</span>}
									<div className="absolute left-[72px] scale-0 hover:w-9 hover:h-9 group-hover:scale-100 origin-left transition-transform bg-white text-white text-sm py-2 px-3 rounded-md whitespace-nowrap z-50">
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
			</div>
		</>
	);
}

export default Sidebar;
