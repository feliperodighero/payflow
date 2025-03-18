import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Users, LayoutDashboard, CreditCard, FileText } from "lucide-react";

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
				return <LayoutDashboard size={20} />;
			case "clientes":
				return <Users size={20} />;
			case "pagamentos":
				return <CreditCard size={20} />;
			case "relatórios":
				return <FileText size={20} />;
			default:
				return null;
		}
	};

	return (
		<div className="h-screen w-[200px] flex flex-col bg-white border-r border-[--borda]">
			<div className="p-6 pb-8">
				<h1 className="heading-2 text-[--n-active]">PayFlow</h1>
			</div>

			<nav className="flex-1 px-4">
				{items.map((item) => {
					const isActive = location.pathname.startsWith(item.path);
					const icon = getIcon(item.name);

					return (
						<Link
							key={item.path}
							to={item.path}
							className={`
								flex items-center py-3 px-4 mb-1 rounded-md transition-colors
								${
									isActive
										? "bg-[--n-background] text-[--n-active] font-semibold"
										: "text-[--texto-nivel-2] hover:bg-[--n-background] hover:text-[--texto]"
								}
							`}
						>
							{icon && (
								<span
									className={`mr-3 ${
										isActive ? "text-[--n-active]" : "text-[--texto-nivel-2]"
									}`}
								>
									{icon}
								</span>
							)}
							<span className="normal-text">{item.name}</span>
						</Link>
					);
				})}
			</nav>

			<div className="p-4 mt-auto">
				<div className="h-12 w-12 rounded-full bg-[--n-background] flex items-center justify-center">
					<span className="text-[--texto-nivel-2] text-xs font-bold">RB</span>
				</div>
			</div>
		</div>
	);
}

export default Sidebar;
