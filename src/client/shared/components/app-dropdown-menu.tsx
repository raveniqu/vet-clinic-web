import { cn } from "cn";
import {
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "../shadcn/components/ui/dropdown-menu";
import { INPUT_GROUP_CLASSNAME } from "./app-input-group";

export const CONTENT_BACKGROUND_CLASSES = "bg-transparent backdrop-blur-md";

export function AppDropdownMenuContent({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
	return (
		<DropdownMenuContent
			className={cn(CONTENT_BACKGROUND_CLASSES, className)}
			{...props}
		/>
	);
}

export function AppDropdownMenuTrigger({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuTrigger>) {
	return (
		<DropdownMenuTrigger
			className={cn(INPUT_GROUP_CLASSNAME, className)}
			{...props}
		/>
	);
}
