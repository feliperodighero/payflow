import React from "react";

interface ClientFormProps {
	onSubmit: (data: any) => void;
	initialData?: any;
}

export function ClientForm({ onSubmit, initialData }: ClientFormProps) {
	return (
		<div className="space-y-4 p-4 bg-white rounded-lg shadow">
			<h2 className="text-xl font-bold">
				{initialData ? "Editar Cliente" : "Novo Cliente"}
			</h2>

			<form
				onSubmit={(e) => {
					e.preventDefault();
					// Implementar lógica de envio do formulário
					onSubmit({});
				}}
			>
				<div className="space-y-4">
					<div>
						<label htmlFor="name" className="block text-sm font-medium">
							Nome
						</label>
						<input
							id="name"
							type="text"
							className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
							defaultValue={initialData?.name || ""}
						/>
					</div>

					<div>
						<label htmlFor="email" className="block text-sm font-medium">
							Email
						</label>
						<input
							id="email"
							type="email"
							className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
							defaultValue={initialData?.email || ""}
						/>
					</div>

					<div>
						<label htmlFor="phone" className="block text-sm font-medium">
							Telefone
						</label>
						<input
							id="phone"
							type="text"
							className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
							defaultValue={initialData?.phone || ""}
						/>
					</div>

					<div className="flex justify-end space-x-2 pt-4">
						<button
							type="button"
							className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium"
						>
							Cancelar
						</button>
						<button
							type="submit"
							className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium"
						>
							{initialData ? "Atualizar" : "Criar"}
						</button>
					</div>
				</div>
			</form>
		</div>
	);
}

export default ClientForm;
