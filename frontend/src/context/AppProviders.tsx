import React, { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import { ClientProvider } from "./ClientContext";
import { InvoiceProvider } from "./InvoiceContext";

interface AppProvidersProps {
	children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
	return (
		<QueryClientProvider client={queryClient}>
			<ClientProvider>
				<InvoiceProvider>{children}</InvoiceProvider>
			</ClientProvider>
		</QueryClientProvider>
	);
};

export default AppProviders;
