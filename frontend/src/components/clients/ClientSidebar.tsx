import React from "react";
import { Client } from "../../types";
import { Button } from "../ui/button";
import { X, Trash } from "lucide-react";

interface ClientSidebarProps {
	client: Client | null;
	onClose: () => void;
}

export function ClientSidebar({ client, onClose }: ClientSidebarProps) {
	if (!client) return null;

	return (
		<div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-[--borda] shadow-lg overflow-y-auto z-50">
			<div className="p-4 border-b border-[--borda] flex justify-between items-center">
				<div>
					<h2 className="font-semibold text-lg">{client.name}</h2>
					<p className="text-xs text-[--texto-inactive]">#{client.id}</p>
				</div>
				<Button variant="ghost" size="icon" onClick={onClose}>
					<X className="h-4 w-4" />
				</Button>
			</div>

			<div className="p-6 space-y-6">
				{/* Informações básicas */}
				<div>
					<div className="mb-4">
						<h3 className="text-sm font-medium text-[--texto-inactive]">
							Nome
						</h3>
						<p className="mt-1">{client.name}</p>
					</div>

					<div className="mb-4">
						<h3 className="text-sm font-medium text-[--texto-inactive]">
							Email
						</h3>
						<p className="mt-1">{client.email}</p>
					</div>
				</div>

				{/* Informações de faturamento */}
				<div className="pt-4 border-t border-[--borda]">
					<h3 className="font-medium mb-4">Informações de faturamento</h3>

					<div className="space-y-4">
						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								País
							</h4>
							<p className="mt-1">{client.country || "Não informado"}</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								CEP
							</h4>
							<p className="mt-1">99704-094</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Endereço
							</h4>
							<p className="mt-1">Rua Clementina Rossi</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Número
							</h4>
							<p className="mt-1">585</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Estado
							</h4>
							<p className="mt-1">Rio Grande do Sul</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Cidade
							</h4>
							<p className="mt-1">Erechim</p>
						</div>
					</div>
				</div>

				{/* Informações de localização */}
				<div className="pt-4 border-t border-[--borda]">
					<h3 className="font-medium mb-4">Localização</h3>

					<div className="space-y-4">
						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Idioma
							</h4>
							<p className="mt-1">Português</p>
						</div>

						<div>
							<h4 className="text-sm font-medium text-[--texto-inactive]">
								Moeda
							</h4>
							<p className="mt-1">BRL - Real Brasileiro</p>
						</div>
					</div>
				</div>

				{/* Informações fiscais */}
				<div className="pt-4 border-t border-[--borda]">
					<h3 className="font-medium mb-4">Informações fiscais</h3>

					<div className="space-y-4">
						<div className="flex items-start gap-3">
							<div className="flex-1">
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									Documento
								</h4>
								<p className="mt-1">BR-CPF</p>
							</div>
							<div className="flex-1">
								<h4 className="text-sm font-medium text-[--texto-inactive]">
									CPF
								</h4>
								<p className="mt-1">{client.document || "Não informado"}</p>
							</div>
							<div className="flex items-center justify-center pt-5">
								<Button variant="ghost" size="icon" className="text-red-500">
									<Trash className="h-4 w-4" />
								</Button>
							</div>
						</div>
					</div>
				</div>

				{/* Botões de ação */}
				<div className="pt-6 flex gap-2">
					<Button className="w-1/2" variant="outline" onClick={onClose}>
						Cancelar
					</Button>
					<Button className="w-1/2" onClick={onClose}>
						Salvar
					</Button>
				</div>
			</div>
		</div>
	);
}

export default ClientSidebar;
