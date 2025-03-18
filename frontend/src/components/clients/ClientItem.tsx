import React from "react";
import { Client } from "../../types";

interface ClientItemProps {
	client: Client;
	onClick: () => void;
}

export function ClientItem({ client, onClick }: ClientItemProps) {
	return (
		<div
			className="p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition group"
			onClick={onClick}
		>
			<div className="flex items-center justify-between">
				<div>
					<h3 className="font-medium group-hover:text-blue-600">
						{client.name}
					</h3>
					<p className="text-sm text-gray-500">{client.email}</p>
					<p className="text-sm text-gray-500">{client.phone}</p>
				</div>
				<div>
					<button className="p-1 text-blue-600 hover:text-blue-800">
						Detalhes
					</button>
				</div>
			</div>
		</div>
	);
}

export default ClientItem;
