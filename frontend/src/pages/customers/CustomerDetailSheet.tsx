import React, { useState, useCallback, useEffect } from "react";
import { Customer } from "../../types";
import { UpdateCustomerDTO } from "../../services/customerService";

// Tipos para o formulário
type DocType = "CPF" | "CNPJ" | "PASSPORT";

interface CustomerFormData {
	name: string;
	email: string;
	phone?: string;
	document: string;
	docType: DocType;
	country: string;
}

interface CustomerDetailSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	customer: Customer | null;
	onUpdate: (id: string, data: UpdateCustomerDTO) => void;
	onDelete: (id: string) => void;
	loading?: boolean;
}

// Função para formatar o país
const formatCountry = (countryCode: string): string => {
	const countries: Record<string, string> = {
		BR: "Brasil",
		US: "Estados Unidos",
		AR: "Argentina",
		UY: "Uruguai",
		PY: "Paraguai",
		CL: "Chile",
		PE: "Peru",
		CO: "Colômbia",
		VE: "Venezuela",
		EC: "Equador",
		BO: "Bolívia",
		MX: "México",
		PT: "Portugal",
		ES: "Espanha",
	};
	return countries[countryCode] || countryCode;
};

// Função para formatar o tipo de documento
const formatDocType = (docType: string): string => {
	const types: Record<string, string> = {
		cpf: "CPF",
		cnpj: "CNPJ",
		passport: "Passaporte",
	};
	return types[docType.toLowerCase()] || docType.toUpperCase();
};

// Função para formatar data
const formatDate = (date: Date | string | undefined): string => {
	if (!date) return "Data não informada";
	try {
		return new Date(date).toLocaleDateString("pt-BR");
	} catch {
		return "Data inválida";
	}
};

export function CustomerDetailSheet({
	open,
	onOpenChange,
	customer,
	onUpdate,
	onDelete,
	loading = false,
}: CustomerDetailSheetProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [formData, setFormData] = useState<CustomerFormData>({
		name: "",
		email: "",
		phone: "",
		document: "",
		docType: "CPF",
		country: "BR",
	});
	const [errors, setErrors] = useState<Record<string, string>>({});

	// Atualizar formData quando customer mudar
	useEffect(() => {
		if (customer) {
			setFormData({
				name: customer.name,
				email: customer.email,
				phone: customer.phone || "",
				document: customer.taxId,
				docType: customer.taxIdType.toUpperCase() as DocType,
				country: customer.country,
			});
		}
	}, [customer]);

	// Função para validar o formulário
	const validateForm = useCallback((): boolean => {
		const newErrors: Record<string, string> = {};

		if (!formData.name.trim()) {
			newErrors.name = "Nome é obrigatório";
		} else if (formData.name.trim().length < 2) {
			newErrors.name = "Nome deve ter pelo menos 2 caracteres";
		}

		if (!formData.email.trim()) {
			newErrors.email = "Email é obrigatório";
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = "Email inválido";
		}

		if (
			formData.phone &&
			formData.phone.trim().length > 0 &&
			formData.phone.trim().length < 8
		) {
			newErrors.phone = "Telefone deve ter pelo menos 8 caracteres";
		}

		if (!formData.document.trim()) {
			newErrors.document = "Documento é obrigatório";
		}

		if (!formData.docType || !formData.docType.trim()) {
			newErrors.docType = "Tipo de documento é obrigatório";
		}

		if (!formData.country.trim()) {
			newErrors.country = "País é obrigatório";
		} else if (formData.country.length !== 2) {
			newErrors.country = "Selecione um país válido";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	}, [formData]);

	// Função para lidar com mudanças nos inputs
	const handleInputChange = useCallback(
		(field: keyof CustomerFormData, value: string) => {
			setFormData((prev) => ({ ...prev, [field]: value }));
			// Limpar erro do campo quando o usuário começar a digitar
			setErrors((prev) => {
				const newErrors = { ...prev };
				delete newErrors[field];
				return newErrors;
			});
		},
		[]
	);

	// Função para submeter o formulário de edição
	const handleUpdate = useCallback(
		(e: React.FormEvent) => {
			e.preventDefault();
			if (validateForm() && customer) {
				// Transformar dados do formulário para o DTO do backend
				const updateDTO: UpdateCustomerDTO = {
					name: formData.name.trim(),
					email: formData.email.trim(),
					phone: formData.phone?.trim() || undefined,
					taxId: formData.document.trim(),
					taxIdType: formData.docType.toLowerCase(),
					country: formData.country.trim(),
				};

				onUpdate(customer.id, updateDTO);
				setIsEditing(false);
			}
		},
		[formData, validateForm, customer, onUpdate]
	);

	// Função para cancelar edição
	const handleCancelEdit = useCallback(() => {
		setIsEditing(false);
		setErrors({});
		// Resetar para dados originais
		if (customer) {
			setFormData({
				name: customer.name,
				email: customer.email,
				phone: customer.phone || "",
				document: customer.taxId,
				docType: customer.taxIdType.toUpperCase() as DocType,
				country: customer.country,
			});
		}
	}, [customer]);

	// Função para excluir cliente
	const handleDelete = useCallback(() => {
		if (
			customer &&
			window.confirm("Tem certeza que deseja excluir este cliente?")
		) {
			onDelete(customer.id);
		}
	}, [customer, onDelete]);

	// Resetar estado quando o sheet fechar
	const handleOpenChange = useCallback(
		(newOpen: boolean) => {
			if (!newOpen) {
				setIsEditing(false);
				setErrors({});
			}
			onOpenChange(newOpen);
		},
		[onOpenChange]
	);

	// Se não estiver aberto, não renderizar nada
	if (!open || !customer) return null;

	return (
		<div className="fixed inset-0 z-50 flex">
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-black/50"
				onClick={() => handleOpenChange(false)}
			/>

			{/* Modal Content */}
			<div className="fixed right-0 top-0 h-full w-[500px] bg-white shadow-lg z-50 overflow-y-auto">
				{/* Header */}
				<div className="border-b p-6">
					<div className="flex items-center justify-between">
						<div>
							<h2 className="text-lg font-semibold">
								{isEditing ? "Editar Cliente" : "Detalhes do Cliente"}
							</h2>
							<p className="text-sm text-gray-600 mt-1">
								{customer.email} • Criado em {formatDate(customer.created_at)}
							</p>
						</div>
						<button
							onClick={() => handleOpenChange(false)}
							className="text-gray-400 hover:text-gray-600"
							type="button"
						>
							<svg
								className="w-6 h-6"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M6 18L18 6M6 6l12 12"
								/>
							</svg>
						</button>
					</div>
				</div>

				{isEditing ? (
					/* Modo de Edição */
					<form onSubmit={handleUpdate} className="p-6 space-y-6">
						{/* Nome */}
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Nome *
							</label>
							<input
								type="text"
								placeholder="Nome completo"
								value={formData.name}
								onChange={(e) => handleInputChange("name", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.name ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.name && (
								<p className="text-sm text-red-500">{errors.name}</p>
							)}
						</div>

						{/* Email */}
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Email *
							</label>
							<input
								type="email"
								placeholder="email@exemplo.com"
								value={formData.email}
								onChange={(e) => handleInputChange("email", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.email ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.email && (
								<p className="text-sm text-red-500">{errors.email}</p>
							)}
						</div>

						{/* Telefone */}
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								Telefone
							</label>
							<input
								type="tel"
								placeholder="(00) 00000-0000"
								value={formData.phone}
								onChange={(e) => handleInputChange("phone", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.phone ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							/>
							{errors.phone && (
								<p className="text-sm text-red-500">{errors.phone}</p>
							)}
						</div>

						{/* Documento e Tipo */}
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<label className="text-sm font-medium text-gray-700">
									Documento *
								</label>
								<input
									type="text"
									placeholder="000.000.000-00"
									value={formData.document}
									onChange={(e) =>
										handleInputChange("document", e.target.value)
									}
									className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
										errors.document ? "border-red-500" : "border-gray-300"
									}`}
									disabled={loading}
								/>
								{errors.document && (
									<p className="text-sm text-red-500">{errors.document}</p>
								)}
							</div>

							<div className="space-y-2">
								<label className="text-sm font-medium text-gray-700">
									Tipo *
								</label>
								<select
									value={formData.docType}
									onChange={(e) =>
										handleInputChange("docType", e.target.value as DocType)
									}
									className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
										errors.docType ? "border-red-500" : "border-gray-300"
									}`}
									disabled={loading}
								>
									<option value="CPF">CPF</option>
									<option value="CNPJ">CNPJ</option>
									<option value="PASSPORT">Passaporte</option>
								</select>
								{errors.docType && (
									<p className="text-sm text-red-500">{errors.docType}</p>
								)}
							</div>
						</div>

						{/* País */}
						<div className="space-y-2">
							<label className="text-sm font-medium text-gray-700">
								País *
							</label>
							<select
								value={formData.country}
								onChange={(e) => handleInputChange("country", e.target.value)}
								className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
									errors.country ? "border-red-500" : "border-gray-300"
								}`}
								disabled={loading}
							>
								<option value="BR">Brasil</option>
								<option value="US">Estados Unidos</option>
								<option value="AR">Argentina</option>
								<option value="UY">Uruguai</option>
								<option value="PY">Paraguai</option>
								<option value="CL">Chile</option>
								<option value="PE">Peru</option>
								<option value="CO">Colômbia</option>
								<option value="VE">Venezuela</option>
								<option value="EC">Equador</option>
								<option value="BO">Bolívia</option>
								<option value="MX">México</option>
								<option value="PT">Portugal</option>
								<option value="ES">Espanha</option>
							</select>
							{errors.country && (
								<p className="text-sm text-red-500">{errors.country}</p>
							)}
						</div>

						{/* Footer - Modo Edição */}
						<div className="border-t pt-6 flex justify-end gap-3">
							<button
								type="button"
								onClick={handleCancelEdit}
								disabled={loading}
								className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50"
							>
								Cancelar
							</button>
							<button
								type="submit"
								disabled={loading}
								className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
							>
								{loading ? "Salvando..." : "Salvar Alterações"}
							</button>
						</div>
					</form>
				) : (
					/* Modo de Visualização */
					<div className="p-6 space-y-6">
						{/* Informações do Cliente */}
						<div className="space-y-4">
							<div>
								<h3 className="text-sm font-medium text-gray-500">Nome</h3>
								<p className="text-base font-medium">{customer.name}</p>
							</div>

							<div>
								<h3 className="text-sm font-medium text-gray-500">Email</h3>
								<p className="text-base">{customer.email}</p>
							</div>

							<div>
								<h3 className="text-sm font-medium text-gray-500">Telefone</h3>
								<p className="text-base">{customer.phone || "Não informado"}</p>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<h3 className="text-sm font-medium text-gray-500">
										Documento
									</h3>
									<p className="text-base font-mono">{customer.taxId}</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-gray-500">Tipo</h3>
									<p className="text-base">
										{formatDocType(customer.taxIdType)}
									</p>
								</div>
							</div>

							<div>
								<h3 className="text-sm font-medium text-gray-500">País</h3>
								<p className="text-base">{formatCountry(customer.country)}</p>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div>
									<h3 className="text-sm font-medium text-gray-500">ID</h3>
									<p className="text-xs font-mono bg-gray-100 p-2 rounded">
										{customer.id}
									</p>
								</div>
								<div>
									<h3 className="text-sm font-medium text-gray-500">
										Atualizado em
									</h3>
									<p className="text-base">{formatDate(customer.updated_at)}</p>
								</div>
							</div>
						</div>

						{/* Footer - Modo Visualização */}
						<div className="border-t pt-6 flex justify-end gap-3">
							<button
								onClick={handleDelete}
								disabled={loading}
								className="px-4 py-2 border border-red-300 text-red-700 rounded-md hover:bg-red-50 disabled:opacity-50"
							>
								Excluir
							</button>
							<button
								onClick={() => setIsEditing(true)}
								disabled={loading}
								className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
							>
								Editar Cliente
							</button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}

export default CustomerDetailSheet;
