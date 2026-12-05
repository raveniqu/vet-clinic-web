import { cn } from "cn";
import type { ComponentProps } from "react";
import { SelectContent, SelectTrigger } from "../shadcn/components/ui/select";
import { CONTENT_BACKGROUND_CLASSES } from "./app-dropdown-menu";
import { INPUT_GROUP_CLASSNAME } from "./app-input-group";

export function AppSelectContent({
	className,
	alignItemWithTrigger = false,
	align = "end",
	...props
}: ComponentProps<typeof SelectContent>) {
	return (
		<SelectContent
			alignItemWithTrigger={alignItemWithTrigger}
			align={align}
			className={cn(CONTENT_BACKGROUND_CLASSES, "w-fit", className)}
			{...props}
		/>
	);
}

export function AppSelectTrigger({
	className,
	...props
}: ComponentProps<typeof SelectTrigger>) {
	return (
		<SelectTrigger
			className={cn(INPUT_GROUP_CLASSNAME, "w-fit", className)}
			{...props}
		/>
	);
}
