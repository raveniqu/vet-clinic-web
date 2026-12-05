import { cn } from "cn";
import type { ComponentProps } from "react";
import { ToggleGroupItem } from "../shadcn/components/ui/toggle-group";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "./app-link";

export function AppToggleGroupItem({
	className,
	...props
}: ComponentProps<typeof ToggleGroupItem>) {
	return (
		<ToggleGroupItem
			className={cn(
				"gap-2 px-4 transition-colors duration-150 aria-pressed:bg-primary/10 aria-pressed:text-primary aria-pressed:inset-shadow-primary dark:text-muted-foreground dark:aria-pressed:text-primary-foreground",
				BUTTON_TRANSLUCENT_CLASSNAME,
				className,
			)}
			{...props}
		/>
	);
}
