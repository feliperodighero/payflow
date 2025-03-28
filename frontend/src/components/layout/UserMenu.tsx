import React, { useState, useRef, useEffect } from "react";
import useAuth from "../../hooks/useAuth";
import { LogOut } from "lucide-react";
import md5 from "md5";

const UserMenu: React.FC = () => {
	const { user, logout, tokenInfo } = useAuth();
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	// Obtém o email do usuário do objeto user ou do token
	const userEmail = user?.email || tokenInfo?.email || "";

	// Função para gerar URL do Gravatar
	const getGravatarUrl = (email: string) => {
		const hash = md5(email.trim().toLowerCase());
		return `https://www.gravatar.com/avatar/${hash}?d=mp&s=200`;
	};

	const handleLogout = async () => {
		await logout();
	};

	// Determinar o nome a ser exibido a partir do email
	const displayName = user
		? `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
		  (userEmail ? userEmail.split("@")[0] : "Usuário")
		: userEmail
		? userEmail.split("@")[0]
		: "Usuário";

	// Detectar cliques fora do menu para fechá-lo
	useEffect(() => {
		const handleOutsideClick = (event: MouseEvent) => {
			if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
				setMenuOpen(false);
			}
		};

		if (menuOpen) {
			document.addEventListener("mousedown", handleOutsideClick);
		}

		return () => {
			document.removeEventListener("mousedown", handleOutsideClick);
		};
	}, [menuOpen]);

	// Obter informações da organização do token
	const organizationId = tokenInfo?.organizationId || "";
	// TODO: Substituir por informações reais da organização quando disponíveis
	const organizationName = "Suporte";
	const organizationPlan = "Profissional";

	return (
		<div className="relative" ref={menuRef}>
			{/* Avatar/botão do menu */}
			<div className="flex items-center cursor-pointer">
				<img
					src={
						userEmail ? getGravatarUrl(userEmail) : "/avatar-placeholder.png"
					}
					alt="Avatar"
					onClick={() => setMenuOpen(!menuOpen)}
					className="w-11 h-11 rounded-full border border-gray-200"
				/>
			</div>

			{/* Menu dropdown */}
			{menuOpen && (
				<div className="absolute right-100 bottom-full mb-2 w-80 bg-white rounded-md shadow-lg z-10 border border-gray-200 animate-fadeIn">
					{/* Cabeçalho com informações do usuário */}
					<div className="px-4 py-2 border-b border-gray-100">
						<p className="text-base font-semibold text-gray-800">
							{displayName}
						</p>
						<p className="text-xs text-gray-500 truncate">{userEmail}</p>
					</div>

					{/* Organização atual - usando dados do token */}
					<div className="px-4 py-2 border-b border-gray-100">
						<p className="text-xs text-gray-600">Organização atual</p>
						<div className="flex w-full justify-between items-center">
							<p className="text-base font-semibold text-gray-800">
								{organizationName}
							</p>
							<span className="inline-block px-2 py-0.5 bg-purple-100 text-purple-800 text-xs rounded-full">
								{organizationPlan}
							</span>
						</div>
						{organizationId && (
							<p className="text-xs text-gray-500 mt-1">ID: {organizationId}</p>
						)}
					</div>

					{/* Sair */}
					<div>
						<button
							onClick={handleLogout}
							className="flex items-center w-full px-4 py-4 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 group"
						>
							<LogOut className="h-5 w-5 mr-2 text-gray-500 group-hover:text-red-500" />
							Sair
						</button>
					</div>
				</div>
			)}
		</div>
	);
};

export default UserMenu;
