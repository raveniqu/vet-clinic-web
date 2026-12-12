import { cn } from "cn";
import type { ComponentProps } from "react";
import { ComboboxInput } from "../shadcn/components/ui/combobox";
import { Input } from "../shadcn/components/ui/input";
import {
	InputGroup,
	InputGroupInput,
} from "../shadcn/components/ui/input-group";
import { Textarea } from "../shadcn/components/ui/textarea";

export const INPUT_GROUP_CLASSNAME =
	"border-0 bg-transparent shadow-[inset_0_2px_3px_-1px_rgba(0,0,0,0.1),0_2px_3px_0_rgba(0,0,0,0.1)] dark:ring dark:ring-border";

export function AppInputGroup({
	className,
	...props
}: ComponentProps<typeof InputGroup>) {
	return (
		<InputGroup className={cn(INPUT_GROUP_CLASSNAME, className)} {...props} />
	);
}

export function AppInputGroupInput({
	className,
	...props
}: ComponentProps<typeof InputGroupInput>) {
	return (
		<InputGroupInput
			className={cn("placeholder:text-xs md:placeholder:text-sm", className)}
			{...props}
		/>
	);
}

export function AppInput({
	className,
	...props
}: ComponentProps<typeof Input>) {
	return (
		<Input
			className={cn(
				INPUT_GROUP_CLASSNAME,
				"placeholder:text-xs md:placeholder:text-sm",
				className,
			)}
			{...props}
		/>
	);
}

export function AppComboboxInput({
	className,
	...props
}: ComponentProps<typeof ComboboxInput>) {
	return (
		<ComboboxInput
			className={cn(
				INPUT_GROUP_CLASSNAME,
				"w-full text-base md:text-sm [&_input]:text-base [&_input]:placeholder:text-xs [&_input]:md:text-sm [&_input]:md:placeholder:text-sm",
				className,
			)}
			{...props}
		/>
	);
}

export function AppTextarea({
	className,
	...props
}: ComponentProps<typeof Textarea>) {
	return (
		<Textarea className={cn(INPUT_GROUP_CLASSNAME, className)} {...props} />
	);
}
