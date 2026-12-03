import { cn } from "cn";
import { TabsTrigger } from "../shadcn/components/ui/tabs";

export function AppTabsTrigger({
	className,
	...props
}: React.ComponentProps<typeof TabsTrigger>) {
	return (
		<TabsTrigger
			className={cn(
				"data-active:border-0 data-active:shadow-md/10 data-active:inset-shadow-xs/10",
				className,
			)}
			{...props}
		/>
	);
}
