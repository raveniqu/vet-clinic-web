import { cn } from "cn";
import { Calendar as CalendarIcon, X } from "lucide-react";
import type { ComponentProps, ReactNode, Ref } from "react";
import { Button } from "../shadcn/components/ui/button";
import {
	InputGroupAddon,
	InputGroupButton,
} from "../shadcn/components/ui/input-group";
import { Popover, PopoverTrigger } from "../shadcn/components/ui/popover";
import type { AppCalendarProps } from "./app-calendar";
import { AppCalendar } from "./app-calendar";
import { AppInputGroup } from "./app-input-group";
import { AppPopoverContent } from "./app-popover";

export interface AppDatePickerProps {
	id?: string;
	triggerRef?: Ref<HTMLButtonElement>;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	valueLabel?: string | null;
	placeholder?: string;
	selected?: Date;
	onSelect?: (date: Date | undefined) => void;
	defaultMonth?: Date;
	startMonth?: Date;
	endMonth?: Date;
	disabledDates?: AppCalendarProps["disabled"];
	captionLayout?: AppCalendarProps["captionLayout"];
	calendarClassName?: string;
	disabled?: boolean;
	invalid?: boolean;
	ariaDescribedBy?: string;
	clearable?: boolean;
	clearLabel?: string;
	onClear?: () => void;
	trailingBadge?: ReactNode;
	align?: ComponentProps<typeof AppPopoverContent>["align"];
	className?: string;
	triggerClassName?: string;
}

/**
 * Shared single-date picker wrapped in AppInputGroup so optional clear actions
 * and trailing badges remain inside the control boundary without extra borders.
 */
export function AppDatePicker({
	id,
	triggerRef,
	open,
	onOpenChange,
	valueLabel,
	placeholder = "เลือกวันที่",
	selected,
	onSelect,
	defaultMonth,
	startMonth,
	endMonth,
	disabledDates,
	captionLayout,
	calendarClassName,
	disabled = false,
	invalid = false,
	ariaDescribedBy,
	clearable = false,
	clearLabel = "ล้างวันที่",
	onClear,
	trailingBadge,
	align = "start",
	className,
	triggerClassName,
}: AppDatePickerProps) {
	const hasValue = Boolean(valueLabel);

	return (
		<AppInputGroup
			className={className}
			data-disabled={disabled ? "true" : undefined}
		>
			<Popover open={open} onOpenChange={onOpenChange}>
				<PopoverTrigger
					id={id}
					data-slot="input-group-control"
					render={
						<Button
							ref={triggerRef}
							type="button"
							variant="ghost"
							disabled={disabled}
							aria-invalid={invalid}
							aria-describedby={ariaDescribedBy}
							className={cn(
								"h-full min-w-0 flex-1 justify-start rounded-4xl border-0 px-3 text-left font-normal shadow-none hover:bg-transparent focus-visible:ring-0 dark:hover:bg-transparent",
								!hasValue && "text-muted-foreground",
								triggerClassName,
							)}
						/>
					}
				>
					<div className="flex w-full min-w-0 items-center gap-2">
						<CalendarIcon
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
						<span
							className={cn(
								"truncate",
								hasValue
									? "text-foreground tabular-nums"
									: "text-muted-foreground",
							)}
						>
							{hasValue ? valueLabel : placeholder}
						</span>
						{trailingBadge ? (
							<span className="ml-auto shrink-0">{trailingBadge}</span>
						) : null}
					</div>
				</PopoverTrigger>
				<AppPopoverContent className="w-auto p-0" align={align}>
					<AppCalendar
						mode="single"
						captionLayout={captionLayout}
						selected={selected}
						defaultMonth={defaultMonth}
						startMonth={startMonth}
						endMonth={endMonth}
						disabled={disabledDates}
						onSelect={onSelect}
						className={calendarClassName}
					/>
				</AppPopoverContent>
			</Popover>

			{clearable && hasValue && onClear ? (
				<InputGroupAddon align="inline-end">
					<InputGroupButton
						type="button"
						size="icon-xs"
						disabled={disabled}
						aria-label={clearLabel}
						title={clearLabel}
						onClick={onClear}
					>
						<X className="size-4" aria-hidden="true" />
					</InputGroupButton>
				</InputGroupAddon>
			) : null}
		</AppInputGroup>
	);
}
