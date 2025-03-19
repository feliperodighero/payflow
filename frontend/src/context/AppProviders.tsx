import React, { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import { ClientProvider } from "./ClientContext";
import { CustomerProvider } from "./CustomerContext";
import { InvoiceProvider } from "./InvoiceContext";

interface AppProvidersProps {
	children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
	return (
		<QueryClientProvider client={queryClient}>
			<ClientProvider>
				<CustomerProvider>
					<InvoiceProvider>{children}</InvoiceProvider>
				</CustomerProvider>
			</ClientProvider>
		</QueryClientProvider>
	);
};

export default AppProviders;
