import React, { useState, useCallback } from "react";

// Tipos para o formulário
type DocType = "CPF" | "CNPJ" | "PASSPORT";

interface CreateCustomerFormData {
	name: string;
	email: string;
	phone?: string;
	document: string;
	docType: DocType;
	country: string;
}

// Interface para o DTO que será enviado ao backend
interface CreateCustomerDTO {
	name: string;
	email: string;
	phone?: string;
	taxId: string;
	taxIdType: string;
	country: string;
}

interface CreateCustomerSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSubmit: (data: CreateCustomerDTO) => void;
	loading?: boolean;
}

const initialFormData: CreateCustomerFormData = {
	name: "",
	email: "",
	phone: "",
	document: "",
	docType: "CPF",
	country: "BR",
};

export function CreateCustomerSheet({
	open,
	onOpenChange,
	onSubmit,
	loading = false,
}: CreateCustomerSheetProps) {
	const [formData, setFormData] =
		useState<CreateCustomerFormData>(initialFormData);
	const [errors, setErrors] = useState<Record<string, string>>({});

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
		(field: keyof CreateCustomerFormData, value: string) => {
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

	// Função para submeter o formulário
	const handleSubmit = useCallback(
		(e: React.FormEvent) => {
			e.preventDefault();
			if (validateForm()) {
				// Transformar dados do formulário para o DTO do backend
				const customerDTO: CreateCustomerDTO = {
					name: formData.name.trim(),
					email: formData.email.trim(),
					phone: formData.phone?.trim() || undefined,
					taxId: formData.document.trim(),
					taxIdType: formData.docType.toLowerCase(),
					country: formData.country.trim(),
				};

				onSubmit(customerDTO);
			}
		},
		[formData, validateForm, onSubmit]
	);

	// Função para resetar o formulário
	const resetForm = useCallback(() => {
		setFormData(initialFormData);
		setErrors({});
	}, []);

	// Resetar formulário quando o sheet fechar
	const handleOpenChange = useCallback(
		(newOpen: boolean) => {
			if (!newOpen) {
				resetForm();
			}
			onOpenChange(newOpen);
		},
		[onOpenChange, resetForm]
	);

	// Se não estiver aberto, não renderizar nada
	if (!open) return null;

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
							<h2 className="text-lg font-semibold">Criar Novo Cliente</h2>
							<p className="text-sm text-gray-600 mt-1">
								Preencha as informações abaixo para criar um novo cliente.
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

				{/* Form */}
				<form onSubmit={handleSubmit} className="p-6 space-y-6">
					{/* Nome */}
					<div className="space-y-2">
						<label className="text-sm font-medium text-gray-700">Nome *</label>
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
						<label className="text-sm font-medium text-gray-700">Email *</label>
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
								onChange={(e) => handleInputChange("document", e.target.value)}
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
						<label className="text-sm font-medium text-gray-700">País *</label>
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

					{/* Footer */}
					<div className="border-t pt-6 flex justify-end gap-3">
						<button
							type="button"
							onClick={() => handleOpenChange(false)}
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
							{loading ? "Criando..." : "Criar Cliente"}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
}

export default CreateCustomerSheet;
