import React from "react";
import useAuth from "../hooks/useAuth";

export function ProtectedPage() {
	const { user, logout } = useAuth();

	return (
		<div className="p-6 max-w-4xl mx-auto">
			<h1 className="text-2xl font-bold mb-6">Página Protegida</h1>

			<div className="mb-6 p-4 border rounded bg-green-50">
				<h2 className="font-bold mb-2">Conteúdo protegido!</h2>
				<p>Esta página só é visível para usuários autenticados.</p>

				<div className="mt-4 p-3 bg-white rounded">
					<h3 className="font-semibold">Detalhes do usuário:</h3>
					<pre className="whitespace-pre-wrap mt-2 p-2 bg-gray-100 rounded">
						{JSON.stringify(user, null, 2)}
					</pre>
				</div>

				<button
					onClick={logout}
					className="mt-4 px-4 py-2 bg-red-600 text-white rounded"
				>
					Sair
				</button>
			</div>
		</div>
	);
}

export default ProtectedPage;
