import { cn } from "cn";
import { DropdownMenuContent } from "../shadcn/components/ui/dropdown-menu";

export function AppDropdownMenuContent({
	className,
	...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
	return (
		<DropdownMenuContent
			className={cn("bg-transparent backdrop-blur-md", className)}
			{...props}
		/>
	);
}
