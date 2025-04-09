"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { UserRole } from "@/types/enums";

const formSchema = z.object({
	email: z.string().email("Email inválido"),
	role: z.enum([UserRole.ADMIN, UserRole.USER], {
		required_error: "Selecione uma função",
	}),
});

type FormData = z.infer<typeof formSchema>;

interface AddMemberFormProps {
	onSubmit: (data: FormData) => Promise<void>;
}

export function AddMemberForm({ onSubmit }: AddMemberFormProps) {
	const [isLoading, setIsLoading] = useState(false);
	const form = useForm<FormData>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			email: "",
			role: UserRole.USER,
		},
	});

	const handleSubmit = async (data: FormData) => {
		try {
			setIsLoading(true);
			await onSubmit(data);
			form.reset();
		} catch (error) {
			console.error("Erro ao adicionar membro:", error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
				<FormField
					control={form.control}
					name="email"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Email</FormLabel>
							<FormControl>
								<Input placeholder="email@exemplo.com" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name="role"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Função</FormLabel>
							<Select onValueChange={field.onChange} defaultValue={field.value}>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder="Selecione uma função" />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									<SelectItem value={UserRole.USER}>Usuário</SelectItem>
									<SelectItem value={UserRole.ADMIN}>Administrador</SelectItem>
								</SelectContent>
							</Select>
							<FormMessage />
						</FormItem>
					)}
				/>

				<Button type="submit" disabled={isLoading}>
					{isLoading ? "Enviando convite..." : "Convidar Membro"}
				</Button>
			</form>
		</Form>
	);
}
