import React from "react";
import { cn } from "@/lib/utils";
import { translateStatus, getStatusClass } from "@/lib/formatters";

interface InfoCardProps {
	title?: React.ReactNode;
	subtitle?: React.ReactNode;
	rightContent?: React.ReactNode;
	footerContent?: React.ReactNode;
	className?: string;
	children?: React.ReactNode;
}

export const InfoCard = React.forwardRef<
	HTMLDivElement,
	InfoCardProps & React.HTMLAttributes<HTMLDivElement>
>(
	(
		{
			title,
			subtitle,
			rightContent,
			footerContent,
			className,
			children,
			...props
		},
		ref
	) => {
		return (
			<div
				ref={ref}
				className={cn("p-3 border border-[--borda] rounded-md", className)}
				{...props}
			>
				<div className="flex justify-between items-center mb-2">
					{(title || subtitle) && (
						<div>
							{title &&
								(typeof title === "string" ? (
									<h4 className="font-bold text-16 leading-[19px] text-[--texto]">
										{title}
									</h4>
								) : (
									title
								))}
							{subtitle &&
								(typeof subtitle === "string" ? (
									<p className="text-xs text-[--texto-inactive]">{subtitle}</p>
								) : (
									subtitle
								))}
						</div>
					)}
					{rightContent && <div className="text-right">{rightContent}</div>}
				</div>
				{children}
				{footerContent && <div className="mt-2">{footerContent}</div>}
			</div>
		);
	}
);

InfoCard.displayName = "InfoCard";

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
	status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
	status,
	className,
	...props
}) => {
	return (
		<span
			className={cn(
				"inline-block px-2 py-1 text-xs rounded-full",
				getStatusClass(status),
				className
			)}
			{...props}
		>
			{translateStatus(status)}
		</span>
	);
};

export const EmptyState: React.FC<{
	message: string;
	action?: React.ReactNode;
}> = ({ message, action }) => {
	return (
		<div className="text-center py-8 text-[--texto-inactive]">
			<p className="font-normal text-16 leading-[19px]">{message}</p>
			{action && <div className="mt-4">{action}</div>}
		</div>
	);
};
