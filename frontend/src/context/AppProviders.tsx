import React, { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import { CustomerProvider } from "./CustomerContext";
import { InvoiceProvider } from "./InvoiceContext";
import { AuthProvider } from "./AuthContext";

interface AppProvidersProps {
	children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
	return (
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<CustomerProvider>
					<InvoiceProvider>{children}</InvoiceProvider>
				</CustomerProvider>
			</AuthProvider>
		</QueryClientProvider>
	);
};

export default AppProviders;
