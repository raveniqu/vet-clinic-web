import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	SheetContent,
	SheetDescription,
	SheetFooter,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "../shadcn/components/ui/sheet";

export function AppSheetContent({
	className,
	...props
}: React.ComponentProps<typeof SheetContent>) {
	return (
		<SheetContent
			className={cn(
				"w-full! bg-secondary sm:max-w-xl! md:max-w-2xl! lg:max-w-3xl! 2xl:max-w-4xl!",
				className,
			)}
			{...props}
		/>
	);
}

export function AppSheetHeader({
	className,
	...props
}: React.ComponentProps<typeof SheetHeader>) {
	return (
		<SheetHeader
			className={cn("gap-2 p-4 text-left md:p-6", className)}
			{...props}
		/>
	);
}

export function AppSheetFooter({
	className,
	...props
}: React.ComponentProps<typeof SheetFooter>) {
	return <SheetFooter className={cn("p-4 md:p-6", className)} {...props} />;
}

export function AppSheetTitle({
	className,
	icon,
	children,
	...props
}: React.ComponentProps<typeof SheetTitle> & { icon: LucideIcon }) {
	const Icon = icon;

	return (
		<SheetTitle
			className={cn("flex items-center gap-2 text-lg sm:text-xl", className)}
			{...props}
		>
			<Icon className="size-5 stroke-primary" aria-hidden="true" />
			{children}
		</SheetTitle>
	);
}

export function AppSheetDescription({
	className,
	...props
}: React.ComponentProps<typeof SheetDescription>) {
	return (
		<SheetDescription
			className={cn("text-sm leading-relaxed whitespace-normal", className)}
			{...props}
		/>
	);
}

export function AppSheetTrigger({
	className,
	...props
}: React.ComponentProps<typeof SheetTrigger>) {
	return <SheetTrigger className={cn("", className)} {...props} />;
}
