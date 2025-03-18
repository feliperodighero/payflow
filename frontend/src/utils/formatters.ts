/**
 * Formata um número como valor monetário em BRL
 */
export function formatCurrency(value: number): string {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL",
	}).format(value);
}

/**
 * Formata uma data no padrão brasileiro
 */
export function formatDate(date: string | Date): string {
	if (!date) return "";

	const dateObj = typeof date === "string" ? new Date(date) : date;

	return new Intl.DateTimeFormat("pt-BR").format(dateObj);
}

/**
 * Formata um número de telefone
 */
export function formatPhone(phone: string): string {
	if (!phone) return "";

	// Remove caracteres não numéricos
	const cleaned = phone.replace(/\D/g, "");

	// Formata de acordo com a quantidade de dígitos
	if (cleaned.length === 11) {
		// Celular: (99) 99999-9999
		return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
	} else if (cleaned.length === 10) {
		// Fixo: (99) 9999-9999
		return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
	}

	return phone;
}

/**
 * Formata um CPF
 */
export function formatCPF(cpf: string): string {
	if (!cpf) return "";

	const cleaned = cpf.replace(/\D/g, "");

	if (cleaned.length !== 11) return cpf;

	return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

/**
 * Formata um CNPJ
 */
export function formatCNPJ(cnpj: string): string {
	if (!cnpj) return "";

	const cleaned = cnpj.replace(/\D/g, "");

	if (cleaned.length !== 14) return cnpj;

	return cleaned.replace(
		/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
		"$1.$2.$3/$4-$5"
	);
}
