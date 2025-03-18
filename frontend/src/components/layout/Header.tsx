import React from "react";

interface HeaderProps {
	title: string;
	userName?: string;
}

export function Header({ title, userName }: HeaderProps) {
	return (
		<header className="bg-white shadow px-6 py-4">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold">{title}</h1>

				{userName && (
					<div className="flex items-center">
						<div className="mr-4 text-sm text-gray-600">
							Bem-vindo, <span className="font-medium">{userName}</span>
						</div>
						<button className="p-2 text-sm text-gray-600 hover:text-gray-900">
							Sair
						</button>
					</div>
				)}
			</div>
		</header>
	);
}

export default Header;
