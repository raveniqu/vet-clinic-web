import { cn } from "cn";
import { TabsList, TabsTrigger } from "../shadcn/components/ui/tabs";

export function AppTabsList({
	className,
	...props
}: React.ComponentProps<typeof TabsList>) {
	return (
		<TabsList
			className={cn("shadow-sm inset-shadow-2xs", className)}
			{...props}
		/>
	);
}

export function AppTabsTrigger({
	className,
	...props
}: React.ComponentProps<typeof TabsTrigger>) {
	return (
		<TabsTrigger
			className={cn(
				"rounded-full border-0 data-active:shadow-md/10 data-active:inset-shadow-xs/10",
				className,
			)}
			{...props}
		/>
	);
}
