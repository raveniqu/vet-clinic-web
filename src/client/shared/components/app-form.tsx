import type {
	AppFieldExtendedReactFormApi,
	FormValidateFn,
	FormValidateOrFn,
} from "@tanstack/react-form";
import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { cn } from "cn";
import { Calendar as CalendarIcon, Loader2, X } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useState } from "react";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Button } from "../shadcn/components/ui/button";
import { Field } from "../shadcn/components/ui/field";
import { Popover } from "../shadcn/components/ui/popover";
import {
	Select,
	SelectItem,
	SelectValue,
} from "../shadcn/components/ui/select";
import { AppCalendar } from "./app-calendar";
import { AppFieldDescription, AppFieldError, AppFieldLabel } from "./app-field";
import {
	AppInput,
	AppTextarea,
	INPUT_GROUP_CLASSNAME,
} from "./app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "./app-link";
import { AppPopoverContent, AppPopoverTrigger } from "./app-popover";
import { AppSelectContent, AppSelectTrigger } from "./app-select";

export const { fieldContext, formContext, useFieldContext, useFormContext } =
	createFormHookContexts();

export function extractFormErrorMessage(error: unknown): string | undefined {
	if (typeof error === "string" && error.length > 0) {
		return error;
	}
	if (
		typeof error === "object" &&
		error !== null &&
		"message" in error &&
		typeof error.message === "string" &&
		error.message.length > 0
	) {
		return error.message;
	}
	return undefined;
}

export function normalizeFormErrors(
	errors: readonly unknown[],
): Array<{ message?: string } | undefined> {
	return errors.map((error) => {
		const message = extractFormErrorMessage(error);
		return message ? { message } : undefined;
	});
}

interface AppFormTextFieldProps {
	label: string;
	required?: boolean;
	type?: InputHTMLAttributes<HTMLInputElement>["type"];
	inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
	maxLength?: number;
	placeholder?: string;
	autoComplete?: string;
	description?: string;
	disabled?: boolean;
	className?: string;
	fieldClassName?: string;
}

export function AppFormTextField({
	label,
	required = false,
	type = "text",
	inputMode,
	maxLength,
	placeholder,
	autoComplete,
	description,
	disabled,
	className,
	fieldClassName,
}: AppFormTextFieldProps) {
	const field = useFieldContext<string>();
	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);

	return (
		<Field data-invalid={isInvalid} className={fieldClassName}>
			<AppFieldLabel htmlFor={field.name}>
				<span>{label}</span>
				{required ? (
					<span className="font-bold text-destructive">*</span>
				) : null}
			</AppFieldLabel>
			<AppInput
				id={field.name}
				name={field.name}
				type={type}
				inputMode={inputMode}
				maxLength={maxLength}
				value={field.state.value}
				placeholder={placeholder}
				autoComplete={autoComplete}
				disabled={disabled}
				aria-invalid={isInvalid}
				className={cn("placeholder:text-sm", className)}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value)}
			/>
			{firstError ? (
				<AppFieldError>{firstError}</AppFieldError>
			) : description ? (
				<AppFieldDescription>{description}</AppFieldDescription>
			) : null}
		</Field>
	);
}

interface AppFormTextareaFieldProps {
	label: string;
	required?: boolean;
	placeholder?: string;
	description?: string;
	disabled?: boolean;
	rows?: number;
	className?: string;
	fieldClassName?: string;
}

export function AppFormTextareaField({
	label,
	required = false,
	placeholder,
	description,
	disabled,
	rows = 3,
	className,
	fieldClassName,
}: AppFormTextareaFieldProps) {
	const field = useFieldContext<string>();
	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);

	return (
		<Field data-invalid={isInvalid} className={fieldClassName}>
			<AppFieldLabel htmlFor={field.name}>
				<span>{label}</span>
				{required ? (
					<span className="font-bold text-destructive">*</span>
				) : null}
			</AppFieldLabel>
			<AppTextarea
				id={field.name}
				name={field.name}
				rows={rows}
				value={field.state.value}
				placeholder={placeholder}
				disabled={disabled}
				aria-invalid={isInvalid}
				className={className}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value)}
			/>
			{description ? (
				<AppFieldDescription>{description}</AppFieldDescription>
			) : null}
			{firstError ? <AppFieldError>{firstError}</AppFieldError> : null}
		</Field>
	);
}

export interface AppFormSelectOption {
	label: string;
	value: string;
	disabled?: boolean;
}

interface AppFormSelectFieldProps {
	label: string;
	options: readonly AppFormSelectOption[];
	placeholder?: string;
	description?: string;
	disabled?: boolean;
	className?: string;
	fieldClassName?: string;
	selectContentClassName?: string;
}

export function AppFormSelectField({
	label,
	options,
	placeholder,
	description,
	disabled,
	className,
	fieldClassName,
	selectContentClassName,
}: AppFormSelectFieldProps) {
	const field = useFieldContext<string>();
	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);

	return (
		<Field data-invalid={isInvalid} className={fieldClassName}>
			<AppFieldLabel htmlFor={field.name}>{label}</AppFieldLabel>
			<Select
				items={options}
				value={field.state.value || null}
				disabled={disabled}
				onValueChange={(nextValue) => {
					if (nextValue) {
						field.handleChange(nextValue);
					}
				}}
			>
				<AppSelectTrigger
					id={field.name}
					className={cn("w-full", className)}
					aria-invalid={isInvalid}
					onBlur={field.handleBlur}
				>
					<SelectValue placeholder={placeholder} />
				</AppSelectTrigger>
				<AppSelectContent
					alignItemWithTrigger={false}
					className={selectContentClassName}
				>
					{options.map((option) => (
						<SelectItem
							key={option.value}
							value={option.value}
							disabled={option.disabled}
						>
							{option.label}
						</SelectItem>
					))}
				</AppSelectContent>
			</Select>
			{description ? (
				<AppFieldDescription>{description}</AppFieldDescription>
			) : null}
			{firstError ? <AppFieldError>{firstError}</AppFieldError> : null}
		</Field>
	);
}

function parseIsoYmdDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const parsed = new Date(year, month - 1, day);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function formatDateToIsoYmd(date: Date): string {
	const year = String(date.getFullYear()).padStart(4, "0");
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

interface AppFormDateFieldProps {
	label: string;
	required?: boolean;
	placeholder?: string;
	description?: string;
	disabled?: boolean;
	clearable?: boolean;
	disableFuture?: boolean;
	startMonth?: Date;
	endMonth?: Date;
	className?: string;
	fieldClassName?: string;
}

export function AppFormDateField({
	label,
	required = false,
	placeholder = "เลือกวันที่",
	description,
	disabled,
	clearable = true,
	disableFuture = false,
	startMonth,
	endMonth,
	className,
	fieldClassName,
}: AppFormDateFieldProps) {
	const field = useFieldContext<string>();
	const [open, setOpen] = useState(false);

	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);
	const selectedDate = parseIsoYmdDate(field.state.value);
	const today = new Date();
	const currentYear = today.getFullYear();
	const resolvedStartMonth = startMonth ?? new Date(currentYear - 20, 0, 1);
	const resolvedEndMonth =
		endMonth ?? (disableFuture ? today : new Date(currentYear + 10, 11, 31));
	const defaultMonth = selectedDate ?? today;

	return (
		<Field data-invalid={isInvalid} className={fieldClassName}>
			<AppFieldLabel htmlFor={field.name}>
				<span>{label}</span>
				{required ? (
					<span className="font-bold text-destructive">*</span>
				) : null}
			</AppFieldLabel>

			<div className="flex items-center gap-2">
				<Popover open={open} onOpenChange={setOpen}>
					<AppPopoverTrigger
						id={field.name}
						render={
							<Button
								type="button"
								variant="ghost"
								disabled={disabled}
								aria-invalid={isInvalid}
								className={cn(
									INPUT_GROUP_CLASSNAME,
									"min-w-0 flex-1 justify-start text-left font-normal",
									!field.state.value && "text-muted-foreground",
									className,
								)}
							/>
						}
					>
						<div className="flex min-w-0 items-center gap-2">
							<CalendarIcon
								className="size-4 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span
								className={cn(
									"truncate",
									field.state.value && "text-foreground tabular-nums",
								)}
							>
								{field.state.value
									? formatThaiShortDate(field.state.value)
									: placeholder}
							</span>
						</div>
					</AppPopoverTrigger>
					<AppPopoverContent className="w-auto p-0" align="start">
						<AppCalendar
							mode="single"
							captionLayout="dropdown"
							selected={selectedDate}
							defaultMonth={defaultMonth}
							startMonth={resolvedStartMonth}
							endMonth={resolvedEndMonth}
							disabled={disableFuture ? { after: today } : undefined}
							onSelect={(nextDate) => {
								if (!nextDate) return;
								field.handleChange(formatDateToIsoYmd(nextDate));
								field.handleBlur();
								setOpen(false);
							}}
						/>
					</AppPopoverContent>
				</Popover>

				{!required && clearable && field.state.value ? (
					<Button
						type="button"
						variant="ghost"
						size="icon"
						disabled={disabled}
						aria-label={`ล้าง${label}`}
						title={`ล้าง${label}`}
						className={cn("shrink-0", BUTTON_TRANSLUCENT_HOVER)}
						onClick={() => {
							field.handleChange("");
							field.handleBlur();
						}}
					>
						<X className="size-4" aria-hidden="true" />
					</Button>
				) : null}
			</div>

			{description ? (
				<AppFieldDescription>{description}</AppFieldDescription>
			) : null}
			{firstError ? <AppFieldError>{firstError}</AppFieldError> : null}
		</Field>
	);
}

interface AppFormSubmitButtonProps {
	children: ReactNode;
	loadingLabel?: string;
	size?: "default" | "xs" | "sm" | "lg";
	className?: string;
	disabled?: boolean;
}

export function AppFormSubmitButton({
	children,
	loadingLabel,
	size = "sm",
	className,
	disabled = false,
}: AppFormSubmitButtonProps) {
	const form = useFormContext();

	return (
		<form.Subscribe selector={(state) => state.isSubmitting}>
			{(isSubmitting) => (
				<Button
					type="submit"
					size={size}
					className={className}
					disabled={disabled || isSubmitting}
				>
					{isSubmitting ? (
						<>
							<Loader2
								className="mr-1.5 size-4 animate-spin"
								aria-hidden="true"
							/>
							<span>{loadingLabel ?? children}</span>
						</>
					) : (
						children
					)}
				</Button>
			)}
		</form.Subscribe>
	);
}

const appFieldComponents = {
	TextField: AppFormTextField,
	TextareaField: AppFormTextareaField,
	SelectField: AppFormSelectField,
	DateField: AppFormDateField,
};

const appFormComponents = {
	SubmitButton: AppFormSubmitButton,
};

export type AppFormApi<
	TFormData extends Record<string, unknown>,
	TOnSubmit extends
		| undefined
		| FormValidateOrFn<TFormData> = FormValidateFn<TFormData>,
> = AppFieldExtendedReactFormApi<
	TFormData,
	undefined,
	undefined,
	undefined,
	undefined,
	undefined,
	TOnSubmit,
	undefined,
	undefined,
	undefined,
	undefined,
	never,
	typeof appFieldComponents,
	typeof appFormComponents
>;

export function createZodStepValidatorErrors<
	TValues extends Record<string, unknown>,
>(
	schema: {
		safeParse: (input: unknown) => {
			success: boolean;
			error?: { issues: readonly { path: PropertyKey[]; message: string }[] };
		};
	},
	values: TValues,
): Partial<Record<Extract<keyof TValues, string>, string>> {
	const result = schema.safeParse(values);
	if (result.success || !result.error) {
		return {};
	}

	const fieldErrors: Partial<Record<Extract<keyof TValues, string>, string>> =
		{};
	for (const issue of result.error.issues) {
		const key = issue.path[0];
		if (typeof key === "string" && !(key in fieldErrors)) {
			fieldErrors[key as Extract<keyof TValues, string>] = issue.message;
		}
	}
	return fieldErrors;
}

export const { useAppForm, withForm, withFieldGroup, useTypedAppFormContext } =
	createFormHook({
		fieldContext,
		formContext,
		fieldComponents: appFieldComponents,
		formComponents: appFormComponents,
	});
