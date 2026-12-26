import { cn } from "cn";
import { ChevronDown, ListFilter, Search, X } from "lucide-react";
import type { ChangeEvent, ReactNode, RefObject } from "react";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";

export interface AppSearchInputProps {
	readonly inputRef: RefObject<HTMLInputElement | null>;
	readonly value: string;
	readonly placeholder: string;
	readonly ariaLabel: string;
	readonly hasSearchTerm: boolean;
	readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
	readonly onClear: () => void;
	readonly clearAriaLabel?: string;
	readonly endAddon?: ReactNode;
	readonly className?: string;
}

export function AppSearchInput({
	inputRef,
	value,
	placeholder,
	ariaLabel,
	hasSearchTerm,
	onChange,
	onClear,
	clearAriaLabel = "ล้างคำค้นหา",
	endAddon,
	className,
}: AppSearchInputProps) {
	const hasEndAddon = Boolean(endAddon);

	return (
		<AppInputGroup className={cn("w-full", className)}>
			<InputGroupAddon>
				<Search className="size-4 text-muted-foreground" aria-hidden="true" />
			</InputGroupAddon>
			<AppInputGroupInput
				ref={inputRef}
				value={value}
				onChange={onChange}
				placeholder={placeholder}
				aria-label={ariaLabel}
			/>
			{hasSearchTerm || hasEndAddon ? (
				<InputGroupAddon align="inline-end" className="gap-1">
					{hasSearchTerm ? (
						<InputGroupButton
							type="button"
							size={hasEndAddon ? "icon-xs" : "icon-sm"}
							variant="ghost"
							aria-label={clearAriaLabel}
							onClick={onClear}
						>
							<X aria-hidden="true" />
						</InputGroupButton>
					) : null}
					{endAddon}
				</InputGroupAddon>
			) : null}
		</AppInputGroup>
	);
}

export interface AppSearchFilterOption<TValue extends string> {
	readonly value: TValue;
	readonly label: string;
}

export interface AppSearchFilterMenuProps<TValue extends string> {
	readonly value: TValue;
	readonly defaultValue: TValue;
	readonly options: readonly AppSearchFilterOption<TValue>[];
	readonly menuLabel: string;
	readonly ariaLabel: string;
	readonly onValueChange: (value: TValue) => void;
	readonly triggerLabel?: string;
	readonly contentClassName?: string;
}

export function AppSearchFilterMenu<TValue extends string>({
	value,
	defaultValue,
	options,
	menuLabel,
	ariaLabel,
	onValueChange,
	triggerLabel,
	contentClassName,
}: AppSearchFilterMenuProps<TValue>) {
	const isActive = value !== defaultValue;
	const resolvedTriggerLabel =
		triggerLabel ??
		options.find((option) => option.value === value)?.label ??
		"";

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<InputGroupButton
						type="button"
						size="xs"
						variant={isActive ? "secondary" : "ghost"}
						aria-label={ariaLabel}
						className="max-w-36 shrink-0 px-2 sm:max-w-48"
					/>
				}
			>
				<ListFilter data-icon="inline-start" aria-hidden="true" />
				<span className="truncate">{resolvedTriggerLabel}</span>
				<ChevronDown data-icon="inline-end" aria-hidden="true" />
			</DropdownMenuTrigger>

			<AppDropdownMenuContent
				align="end"
				className={cn("w-fit max-w-72 min-w-48", contentClassName)}
			>
				<DropdownMenuGroup>
					<DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>
					<DropdownMenuRadioGroup
						value={value}
						onValueChange={(nextValue) => {
							const matched = options.find(
								(option) => option.value === nextValue,
							);
							if (matched) {
								onValueChange(matched.value);
							}
						}}
					>
						{options.map((option) => (
							<DropdownMenuRadioItem key={option.value} value={option.value}>
								{option.label}
							</DropdownMenuRadioItem>
						))}
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>
			</AppDropdownMenuContent>
		</DropdownMenu>
	);
}
