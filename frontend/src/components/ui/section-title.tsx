import React from "react";
import { cn } from "@/lib/utils";

interface SectionTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
	children: React.ReactNode;
}

export const SectionTitle = React.forwardRef<
	HTMLHeadingElement,
	SectionTitleProps
>(({ children, className, ...props }, ref) => {
	return (
		<h3
			ref={ref}
			className={cn(
				"font-bold text-16 leading-[19px] mb-4 text-[--texto]",
				className
			)}
			{...props}
		>
			{children}
		</h3>
	);
});

SectionTitle.displayName = "SectionTitle";
