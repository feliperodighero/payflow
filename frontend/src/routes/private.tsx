import { Route, Navigate } from "react-router-dom";

// Customer Pages
import { CustomersPage } from "@/pages/customers";
import { CustomerDetailPage } from "@/pages/customers/[id]";

// Invoice Pages
import InvoicesPage from "@/pages/invoices";
import InvoiceListPage from "@/pages/invoices/list";
import NewInvoicePage from "@/pages/invoices/new";
import InvoiceReportsPage from "@/pages/invoices/reports";
import { InvoiceDetailPage } from "@/pages/invoices/InvoiceDetailPage";
import { EditInvoicePage } from "@/pages/invoices/EditInvoicePage";

// Other Pages
import SubscriptionsPage from "@/pages/subscriptions";
import SubscriptionDetailPage from "@/pages/subscriptions/SubscriptionDetailPage";
import EditSubscriptionPage from "@/pages/subscriptions/EditSubscriptionPage";
import PlansPage from "@/pages/plans";
import { OrganizationsPage } from "@/pages/organization";
import NotFoundPage from "@/pages/NotFound";

export const PrivateRoutes = [
	// Rota padrão
	<Route key="home" index element={<Navigate to="/customers" replace />} />,

	// Rotas de customers
	<Route key="customers" path="/customers" element={<CustomersPage />} />,
	<Route
		key="customers-detail"
		path="/customers/:id"
		element={<CustomerDetailPage />}
	/>,

	// Rotas de invoices
	<Route key="invoices" path="/invoices" element={<InvoicesPage />} />,
	<Route
		key="invoice-detail"
		path="/invoices/:id"
		element={<InvoiceDetailPage />}
	/>,
	<Route
		key="invoice-edit"
		path="/invoices/edit/:id"
		element={<EditInvoicePage />}
	/>,
	<Route
		key="invoices-all"
		path="/invoices/list"
		element={<InvoiceListPage />}
	/>,
	<Route
		key="invoices-new"
		path="/invoices/new"
		element={<NewInvoicePage />}
	/>,
	<Route
		key="invoices-reports"
		path="/invoices/reports"
		element={<InvoiceReportsPage />}
	/>,

	// Rotas de subscriptions e plans
	<Route
		key="subscriptions"
		path="/subscriptions"
		element={<SubscriptionsPage />}
	/>,
	<Route
		key="subscription-detail"
		path="/subscriptions/:id"
		element={<SubscriptionDetailPage />}
	/>,
	<Route
		key="subscription-edit"
		path="/subscriptions/edit/:id"
		element={<EditSubscriptionPage />}
	/>,
	<Route key="plans" path="/plans" element={<PlansPage />} />,

	// Rotas de configurações
	<Route
		key="organization"
		path="/organization"
		element={<OrganizationsPage />}
	/>,
	<Route key="profile" path="/profile" element={<div>Perfil</div>} />,

	// Página 404
	<Route key="not-found" path="*" element={<NotFoundPage />} />,
];
