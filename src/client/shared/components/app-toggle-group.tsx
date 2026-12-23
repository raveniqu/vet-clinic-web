import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps, ReactElement } from "react";
import { createContext, useContext } from "react";
import {
	ToggleGroup,
	ToggleGroupItem,
} from "../shadcn/components/ui/toggle-group";
import { BUTTON_TRANSLUCENT_HOVER } from "./app-link";

export type AppToggleTone =
	| "primary"
	| "warning"
	| "destructive"
	| "info"
	| "success";

interface AppToggleGroupContextValue {
	tone?: AppToggleTone;
	readOnly?: boolean;
}

const AppToggleGroupContext = createContext<AppToggleGroupContextValue>({});

export const appToggleGroupItemVariants = cva(
	[
		"gap-2 px-4 duration-150 group-aria-invalid/toggle-group:border-destructive/60 dark:text-muted-foreground dark:hover:text-foreground",
		BUTTON_TRANSLUCENT_HOVER,
	],
	{
		variants: {
			tone: {
				primary:
					"aria-pressed:border-primary/30 aria-pressed:bg-primary/15 aria-pressed:text-primary aria-pressed:hover:bg-primary/20 aria-pressed:hover:text-primary dark:aria-pressed:border-sidebar-primary/40 dark:aria-pressed:bg-primary/20 dark:aria-pressed:text-sidebar-primary dark:aria-pressed:hover:bg-primary/25 dark:aria-pressed:hover:text-sidebar-primary",
				warning:
					"aria-pressed:border-warning/30 aria-pressed:bg-warning/15 aria-pressed:text-warning aria-pressed:hover:bg-warning/20 aria-pressed:hover:text-warning dark:aria-pressed:border-warning/40 dark:aria-pressed:text-warning dark:aria-pressed:hover:text-warning",
				destructive:
					"aria-pressed:border-destructive/30 aria-pressed:bg-destructive/15 aria-pressed:text-destructive aria-pressed:hover:bg-destructive/20 aria-pressed:hover:text-destructive dark:aria-pressed:border-destructive/40 dark:aria-pressed:text-destructive dark:aria-pressed:hover:text-destructive",
				info: "aria-pressed:border-info/30 aria-pressed:bg-info/15 aria-pressed:text-info aria-pressed:hover:bg-info/20 aria-pressed:hover:text-info dark:aria-pressed:border-info/40 dark:aria-pressed:text-info dark:aria-pressed:hover:text-info",
				success:
					"aria-pressed:border-success/30 aria-pressed:bg-success/15 aria-pressed:text-success aria-pressed:hover:bg-success/20 aria-pressed:hover:text-success dark:aria-pressed:border-success/40 dark:aria-pressed:text-success dark:aria-pressed:hover:text-success",
			},
			readOnly: {
				true: "disabled:cursor-default disabled:opacity-90",
				false: "",
			},
		},
		defaultVariants: {
			tone: "primary",
			readOnly: false,
		},
	},
);

interface AppToggleGroupBaseProps<TValue extends string = string>
	extends Omit<
		ComponentProps<typeof ToggleGroup>,
		"multiple" | "value" | "defaultValue" | "onValueChange"
	> {
	value?: TValue | null;
	defaultValue?: TValue | null;
	tone?: AppToggleTone;
	readOnly?: boolean;
}

export function AppToggleGroup<TValue extends string = string>(
	props: AppToggleGroupBaseProps<TValue> & {
		allowDeselect?: false;
		onValueChange?: (value: TValue) => void;
	},
): ReactElement;
export function AppToggleGroup<TValue extends string = string>(
	props: AppToggleGroupBaseProps<TValue> & {
		allowDeselect: boolean;
		onValueChange?: (value: TValue | null) => void;
	},
): ReactElement;
export function AppToggleGroup<TValue extends string = string>({
	value,
	defaultValue,
	onValueChange,
	allowDeselect = false,
	tone,
	readOnly = false,
	disabled = false,
	variant = "outline",
	spacing = 2,
	size = "default",
	className,
	children,
	...props
}: AppToggleGroupBaseProps<TValue> & {
	allowDeselect?: boolean;
	onValueChange?: ((value: TValue) => void) | ((value: TValue | null) => void);
}): ReactElement {
	const controlledValue =
		value === undefined
			? undefined
			: value !== null && value !== ""
				? [value]
				: [];
	const normalizedDefaultValue =
		defaultValue !== undefined && defaultValue !== null && defaultValue !== ""
			? [defaultValue]
			: undefined;

	const handleValueChange = (nextValues: readonly unknown[]) => {
		const next =
			typeof nextValues[0] === "string" ? (nextValues[0] as TValue) : null;
		if (allowDeselect) {
			(onValueChange as ((val: TValue | null) => void) | undefined)?.(next);
			return;
		}
		if (next !== null) {
			(onValueChange as ((val: TValue) => void) | undefined)?.(next);
		}
	};

	return (
		<AppToggleGroupContext.Provider value={{ tone, readOnly }}>
			<ToggleGroup
				multiple={false}
				variant={variant}
				spacing={spacing}
				size={size}
				disabled={disabled || readOnly}
				value={controlledValue}
				defaultValue={normalizedDefaultValue}
				onValueChange={handleValueChange}
				className={cn("w-full flex-wrap justify-start", className)}
				{...props}
			>
				{children}
			</ToggleGroup>
		</AppToggleGroupContext.Provider>
	);
}

export interface AppToggleGroupItemProps
	extends ComponentProps<typeof ToggleGroupItem>,
		Omit<VariantProps<typeof appToggleGroupItemVariants>, "readOnly"> {}

export function AppToggleGroupItem({
	className,
	tone,
	disabled,
	...props
}: AppToggleGroupItemProps) {
	const context = useContext(AppToggleGroupContext);
	const resolvedTone = tone ?? context.tone ?? "primary";
	const isReadOnly = Boolean(context.readOnly);

	return (
		<ToggleGroupItem
			disabled={disabled || isReadOnly}
			className={cn(
				appToggleGroupItemVariants({
					tone: resolvedTone,
					readOnly: isReadOnly,
				}),
				className,
			)}
			{...props}
		/>
	);
}
