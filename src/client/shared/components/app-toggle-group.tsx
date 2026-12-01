import { cn } from "cn";
import type { ComponentProps } from "react";
import { ToggleGroupItem } from "../shadcn/components/ui/toggle-group";

export function AppToggleGroupItem({
	className,
	...props
}: ComponentProps<typeof ToggleGroupItem>) {
	return (
		<ToggleGroupItem
			className={cn(
				"gap-1.5 border-0 px-3 text-xs shadow-md/10 inset-shadow-sm/10 transition-colors duration-150 aria-pressed:bg-primary/15 aria-pressed:text-primary dark:text-muted-foreground dark:ring dark:ring-border dark:aria-pressed:text-primary-foreground",
				className,
			)}
			{...props}
		/>
	);
}
