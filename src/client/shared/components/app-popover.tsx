import { cn } from "cn";
import {
	PopoverContent,
	PopoverTrigger,
} from "../shadcn/components/ui/popover";
import { CONTENT_BACKGROUND_CLASSES } from "./app-dropdown-menu";
import { INPUT_GROUP_CLASSNAME } from "./app-input-group";

export function AppPopoverContent({
	className,
	...props
}: React.ComponentProps<typeof PopoverContent>) {
	return (
		<PopoverContent
			className={cn(CONTENT_BACKGROUND_CLASSES, className)}
			{...props}
		/>
	);
}

export function AppPopoverTrigger({
	className,
	...props
}: React.ComponentProps<typeof PopoverTrigger>) {
	return (
		<PopoverTrigger
			className={cn(INPUT_GROUP_CLASSNAME, className)}
			{...props}
		/>
	);
}
