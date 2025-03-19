import React from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
	label: string;
	containerClassName?: string;
	labelClassName?: string;
	inputClassName?: string;
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
	(
		{
			label,
			containerClassName,
			labelClassName,
			inputClassName,
			className,
			...props
		},
		ref
	) => {
		return (
			<div
				className={cn(
					"p-3 border border-[--borda] focus-within:border-[--n-active] focus-within:ring-1 focus-within:ring-[--n-active] rounded-md",
					containerClassName
				)}
			>
				<h3
					className={cn("small-text text-[--texto-inactive]", labelClassName)}
				>
					{label}
				</h3>
				<input
					ref={ref}
					className={cn(
						"w-full mt-1 font-normal text-16 leading-[19px] text-[--texto] bg-transparent outline-none",
						inputClassName,
						className
					)}
					{...props}
				/>
			</div>
		);
	}
);

FormField.displayName = "FormField";
