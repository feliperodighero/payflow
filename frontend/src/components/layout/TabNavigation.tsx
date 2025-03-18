import React from "react";
import { Link, useLocation } from "react-router-dom";

interface Tab {
	label: string;
	path: string;
}

interface TabNavigationProps {
	tabs: Tab[];
}

export function TabNavigation({ tabs }: TabNavigationProps) {
	const location = useLocation();

	return (
		<div className="border-b">
			<nav className="flex space-x-8">
				{tabs.map((tab) => {
					const isActive = location.pathname === tab.path;

					return (
						<Link
							key={tab.path}
							to={tab.path}
							className={`py-3 px-1 border-b-2 font-medium text-sm ${
								isActive
									? "border-blue-500 text-blue-600"
									: "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
							}`}
						>
							{tab.label}
						</Link>
					);
				})}
			</nav>
		</div>
	);
}

export default TabNavigation;
