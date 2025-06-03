import React, { ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../services/queryClient";
import { CustomerProvider } from "./CustomerContext";
import { InvoiceProvider } from "./InvoiceContext";
import { SubscriptionProvider } from "./SubscriptionContext";
import { AuthProvider } from "./AuthContext";
import { PlansProvider } from "./PlansContext";

interface AppProvidersProps {
	children: ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
	return (
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<PlansProvider>
					<CustomerProvider>
						<SubscriptionProvider>
							<InvoiceProvider>{children}</InvoiceProvider>
						</SubscriptionProvider>
					</CustomerProvider>
				</PlansProvider>
			</AuthProvider>
		</QueryClientProvider>
	);
};

export default AppProviders;
