import React from "react";
import { Link } from "react-router-dom";

interface SidebarItem {
	name: string;
	path: string;
	icon?: React.ReactNode;
}

interface SidebarProps {
	items: SidebarItem[];
}

export function Sidebar({ items }: SidebarProps) {
	return (
		<div className="w-64 h-full bg-gray-800 text-white p-4">
			<div className="mb-8">
				<h1 className="text-xl font-bold">PayFlow</h1>
			</div>

			<nav className="space-y-2">
				{items.map((item) => (
					<Link
						key={item.path}
						to={item.path}
						className="flex items-center p-2 rounded-md hover:bg-gray-700 transition"
					>
						{item.icon && <span className="mr-3">{item.icon}</span>}
						<span>{item.name}</span>
					</Link>
				))}
			</nav>
		</div>
	);
}

export default Sidebar;
