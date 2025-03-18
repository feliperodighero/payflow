import React, { ReactNode } from "react";
import { ClientProvider } from "./ClientContext";
import { InvoiceProvider } from "./InvoiceContext";

interface AppProvidersProps {
	children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
	return (
		<ClientProvider>
			<InvoiceProvider>{children}</InvoiceProvider>
		</ClientProvider>
	);
};

export default AppProviders;
