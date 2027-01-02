import type {
	AppFieldExtendedReactFormApi,
	FormValidateFn,
	FormValidateOrFn,
} from "@tanstack/react-form";
import { createFormHook, createFormHookContexts } from "@tanstack/react-form";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { Loader2 } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { useId, useState } from "react";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Button } from "../shadcn/components/ui/button";
import { Field } from "../shadcn/components/ui/field";
import {
	Select,
	SelectItem,
	SelectValue,
} from "../shadcn/components/ui/select";
import { AppDatePicker } from "./app-date-picker";
import { AppFieldDescription, AppFieldError, AppFieldLabel } from "./app-field";
import { AppInput, AppTextarea } from "./app-input-group";
import type { AppRadioCardIconTone } from "./app-radio-group";
import { AppRadioCard, AppRadioGroup } from "./app-radio-group";
import { AppSelectContent, AppSelectTrigger } from "./app-select";
import type { AppToggleTone } from "./app-toggle-group";
import { AppToggleGroup, AppToggleGroupItem } from "./app-toggle-group";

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

			<AppDatePicker
				id={field.name}
				open={open}
				onOpenChange={setOpen}
				valueLabel={
					field.state.value ? formatThaiShortDate(field.state.value) : undefined
				}
				placeholder={placeholder}
				captionLayout="dropdown"
				selected={selectedDate}
				defaultMonth={defaultMonth}
				startMonth={resolvedStartMonth}
				endMonth={resolvedEndMonth}
				disabledDates={disableFuture ? { after: today } : undefined}
				onSelect={(nextDate) => {
					if (!nextDate) return;
					field.handleChange(formatDateToIsoYmd(nextDate));
					field.handleBlur();
					setOpen(false);
				}}
				disabled={disabled}
				invalid={isInvalid}
				clearable={!required && clearable}
				clearLabel={`ล้าง${label}`}
				onClear={() => {
					field.handleChange("");
					field.handleBlur();
				}}
				triggerClassName={className}
			/>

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

export interface AppFormToggleGroupOption<TValue extends string = string> {
	value: TValue;
	label: string;
	icon?: LucideIcon;
	tone?: AppToggleTone;
	description?: string;
	disabled?: boolean;
}

interface AppFormToggleGroupFieldProps<TValue extends string = string> {
	label: string;
	required?: boolean;
	options: readonly AppFormToggleGroupOption<TValue>[];
	description?: string | ((value: TValue) => string | undefined);
	disabled?: boolean;
	readOnly?: boolean;
	size?: "default" | "sm" | "lg";
	allowDeselect?: boolean;
	unsetValue?: TValue;
	onValueChange?: (value: TValue) => void;
	className?: string;
	fieldClassName?: string;
}

export function AppFormToggleGroupField<TValue extends string = string>({
	label,
	required = false,
	options,
	description,
	disabled,
	readOnly = false,
	size = "default",
	allowDeselect = false,
	unsetValue,
	onValueChange,
	className,
	fieldClassName,
}: AppFormToggleGroupFieldProps<TValue>) {
	const field = useFieldContext<TValue>();
	const labelId = useId();
	const descriptionId = useId();
	const errorId = useId();

	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);
	const isFieldDisabled = Boolean(disabled);
	const currentValue = field.state.value;
	const displayValue =
		unsetValue !== undefined && currentValue === unsetValue
			? null
			: currentValue;

	const selectedOption = options.find(
		(option) => option.value === currentValue,
	);
	const resolvedDescription =
		selectedOption?.description ??
		(typeof description === "function"
			? description(currentValue)
			: description);
	const describedBy =
		[
			resolvedDescription ? descriptionId : undefined,
			firstError ? errorId : undefined,
		]
			.filter(Boolean)
			.join(" ") || undefined;

	return (
		<Field
			data-invalid={isInvalid}
			data-disabled={isFieldDisabled || undefined}
			className={cn("gap-2", fieldClassName)}
		>
			<AppFieldLabel id={labelId}>
				<span>{label}</span>
				{required ? (
					<span className="font-bold text-destructive">*</span>
				) : null}
			</AppFieldLabel>

			<AppToggleGroup
				allowDeselect={Boolean(allowDeselect)}
				value={displayValue}
				disabled={isFieldDisabled}
				readOnly={readOnly}
				size={size}
				aria-labelledby={labelId}
				aria-invalid={isInvalid}
				aria-describedby={describedBy}
				className={className}
				onValueChange={(nextValue) => {
					if (nextValue === null) {
						if (!allowDeselect) return;
						const clearedValue = (unsetValue ?? "") as TValue;
						field.handleChange(clearedValue);
						field.handleBlur();
						onValueChange?.(clearedValue);
						return;
					}
					field.handleChange(nextValue);
					field.handleBlur();
					onValueChange?.(nextValue);
				}}
			>
				{options.map((option) => {
					const Icon = option.icon;
					return (
						<AppToggleGroupItem
							key={option.value}
							value={option.value}
							tone={option.tone}
							disabled={isFieldDisabled || option.disabled}
						>
							{Icon ? <Icon aria-hidden="true" /> : null}
							<span>{option.label}</span>
						</AppToggleGroupItem>
					);
				})}
			</AppToggleGroup>

			{resolvedDescription ? (
				<AppFieldDescription id={descriptionId}>
					{resolvedDescription}
				</AppFieldDescription>
			) : null}
			{firstError ? (
				<AppFieldError id={errorId}>{firstError}</AppFieldError>
			) : null}
		</Field>
	);
}

export interface AppFormRadioGroupOption<TValue extends string = string> {
	value: TValue;
	label: string;
	description?: string;
	icon?: LucideIcon;
	iconTone?: AppRadioCardIconTone;
	badge?: ReactNode;
	disabled?: boolean;
}

interface AppFormRadioGroupFieldProps<TValue extends string = string> {
	label: string;
	required?: boolean;
	options: readonly AppFormRadioGroupOption<TValue>[];
	columns?: 1 | 2 | 3;
	description?: string;
	disabled?: boolean;
	onValueChange?: (value: TValue) => void;
	className?: string;
	cardClassName?: string;
	fieldClassName?: string;
}

export function AppFormRadioGroupField<TValue extends string = string>({
	label,
	required = false,
	options,
	columns = 2,
	description,
	disabled,
	onValueChange,
	className,
	cardClassName,
	fieldClassName,
}: AppFormRadioGroupFieldProps<TValue>) {
	const field = useFieldContext<TValue>();
	const labelId = useId();
	const descriptionId = useId();
	const errorId = useId();

	const firstError = extractFormErrorMessage(field.state.meta.errors[0]);
	const isInvalid = Boolean(firstError);
	const isFieldDisabled = Boolean(disabled);
	const describedBy =
		[description ? descriptionId : undefined, firstError ? errorId : undefined]
			.filter(Boolean)
			.join(" ") || undefined;

	return (
		<Field
			data-invalid={isInvalid}
			data-disabled={isFieldDisabled || undefined}
			className={cn("gap-2", fieldClassName)}
		>
			<AppFieldLabel id={labelId}>
				<span>{label}</span>
				{required ? (
					<span className="font-bold text-destructive">*</span>
				) : null}
			</AppFieldLabel>

			<AppRadioGroup
				value={field.state.value}
				columns={columns}
				disabled={isFieldDisabled}
				aria-labelledby={labelId}
				aria-invalid={isInvalid}
				aria-describedby={describedBy}
				className={className}
				onValueChange={(nextValue) => {
					field.handleChange(nextValue);
					field.handleBlur();
					onValueChange?.(nextValue);
				}}
			>
				{options.map((option) => (
					<AppRadioCard
						key={option.value}
						value={option.value}
						title={option.label}
						description={option.description}
						icon={option.icon}
						iconTone={option.iconTone}
						badge={option.badge}
						disabled={isFieldDisabled || option.disabled}
						className={cardClassName}
					/>
				))}
			</AppRadioGroup>

			{description ? (
				<AppFieldDescription id={descriptionId}>
					{description}
				</AppFieldDescription>
			) : null}
			{firstError ? (
				<AppFieldError id={errorId}>{firstError}</AppFieldError>
			) : null}
		</Field>
	);
}

const appFieldComponents = {
	TextField: AppFormTextField,
	TextareaField: AppFormTextareaField,
	SelectField: AppFormSelectField,
	DateField: AppFormDateField,
	ToggleGroupField: AppFormToggleGroupField,
	RadioGroupField: AppFormRadioGroupField,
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
