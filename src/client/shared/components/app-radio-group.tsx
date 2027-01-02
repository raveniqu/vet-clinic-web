import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle2, Circle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { Field, FieldContent } from "../shadcn/components/ui/field";
import {
	RadioGroup,
	RadioGroupItem,
} from "../shadcn/components/ui/radio-group";
import { AppFieldDescription, AppFieldLabel, AppFieldTitle } from "./app-field";

export const appRadioGroupVariants = cva("grid w-full grid-cols-1 gap-3", {
	variants: {
		columns: {
			1: "",
			2: "sm:grid-cols-2",
			3: "md:grid-cols-3",
		},
	},
	defaultVariants: {
		columns: 2,
	},
});

export interface AppRadioGroupProps<TValue extends string = string>
	extends Omit<
			ComponentProps<typeof RadioGroup>,
			"value" | "defaultValue" | "onValueChange"
		>,
		VariantProps<typeof appRadioGroupVariants> {
	value?: TValue;
	defaultValue?: TValue;
	onValueChange?: (value: TValue) => void;
}

export function AppRadioGroup<TValue extends string = string>({
	value,
	defaultValue,
	onValueChange,
	columns = 2,
	className,
	children,
	...props
}: AppRadioGroupProps<TValue>) {
	return (
		<RadioGroup
			value={value}
			defaultValue={defaultValue}
			onValueChange={(nextValue) => {
				if (typeof nextValue === "string") {
					onValueChange?.(nextValue as TValue);
				}
			}}
			className={cn(appRadioGroupVariants({ columns }), className)}
			{...props}
		>
			{children}
		</RadioGroup>
	);
}

export type AppRadioCardIconTone =
	| "default"
	| "success"
	| "info"
	| "warning"
	| "destructive";

const APP_RADIO_ICON_TONE_CLASSES: Record<AppRadioCardIconTone, string> = {
	default:
		"bg-muted text-muted-foreground group-has-data-checked/field-label:bg-primary group-has-data-checked/field-label:text-primary-foreground",
	success:
		"bg-success/10 text-success group-has-data-checked/field-label:bg-success group-has-data-checked/field-label:text-success-foreground",
	info: "bg-info/10 text-info group-has-data-checked/field-label:bg-info group-has-data-checked/field-label:text-info-foreground",
	warning:
		"bg-warning/10 text-warning group-has-data-checked/field-label:bg-warning group-has-data-checked/field-label:text-warning-foreground",
	destructive:
		"bg-destructive/10 text-destructive group-has-data-checked/field-label:bg-destructive group-has-data-checked/field-label:text-destructive-foreground",
};

export interface AppRadioCardProps {
	value: string;
	title: ReactNode;
	description?: ReactNode;
	icon?: LucideIcon;
	iconTone?: AppRadioCardIconTone;
	badge?: ReactNode;
	disabled?: boolean;
	id?: string;
	className?: string;
	titleClassName?: string;
}

export function AppRadioCard({
	value,
	title,
	description,
	icon: Icon,
	iconTone = "default",
	badge,
	disabled = false,
	id,
	className,
	titleClassName,
}: AppRadioCardProps) {
	const generatedId = useId();
	const inputId = id ?? generatedId;

	return (
		<AppFieldLabel
			htmlFor={inputId}
			className={cn(
				"h-full w-full cursor-pointer transition-all not-has-[:disabled,[data-disabled]]:hover:shadow-md/10 has-[:disabled,[data-disabled]]:cursor-not-allowed has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:border-primary/40 has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-primary/5 has-[>[data-slot=field]]:has-data-checked:not-has-[:disabled,[data-disabled]]:hover:border-primary/50 has-[>[data-slot=field]]:has-data-checked:not-has-[:disabled,[data-disabled]]:hover:bg-primary/10 dark:has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:border-primary/40 dark:has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-primary/10 dark:has-[>[data-slot=field]]:has-data-checked:not-has-[:disabled,[data-disabled]]:hover:border-primary/50 dark:has-[>[data-slot=field]]:has-data-checked:not-has-[:disabled,[data-disabled]]:hover:bg-primary/15",
				className,
			)}
		>
			<Field
				orientation="horizontal"
				data-disabled={disabled || undefined}
				className="size-full items-center justify-between gap-3 has-[>[data-slot=field-content]]:items-center"
			>
				<div className="flex min-w-0 flex-1 items-center gap-3">
					{Icon ? (
						<div
							className={cn(
								"flex size-8 shrink-0 items-center justify-center rounded-full transition-colors",
								APP_RADIO_ICON_TONE_CLASSES[iconTone],
							)}
						>
							<Icon className="size-4" aria-hidden="true" />
						</div>
					) : null}

					<FieldContent className="gap-0">
						<AppFieldTitle
							className={cn(
								badge ? "flex flex-wrap items-center gap-2" : undefined,
								"leading-snug",
								titleClassName,
							)}
						>
							{badge ? (
								<>
									<span>{title}</span>
									{badge}
								</>
							) : (
								title
							)}
						</AppFieldTitle>
						{description ? (
							<AppFieldDescription>{description}</AppFieldDescription>
						) : null}
					</FieldContent>
				</div>

				<span className="sr-only">
					<RadioGroupItem value={value} id={inputId} disabled={disabled} />
				</span>
				<CheckCircle2
					className="hidden size-5 shrink-0 text-primary group-has-data-checked/field-label:block dark:text-sidebar-primary"
					aria-hidden="true"
				/>
				<Circle
					className="block size-5 shrink-0 text-muted-foreground/40 group-has-data-checked/field-label:hidden"
					aria-hidden="true"
				/>
			</Field>
		</AppFieldLabel>
	);
}
