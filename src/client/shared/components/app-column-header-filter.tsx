import { cn } from "cn";
import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { Button } from "../shadcn/components/ui/button";
import { Checkbox } from "../shadcn/components/ui/checkbox";
import { Popover, PopoverTrigger } from "../shadcn/components/ui/popover";
import { Separator } from "../shadcn/components/ui/separator";
import { AppPopoverContent } from "./app-popover";

export interface ColumnHeaderFilterOption<TValue extends string = string> {
	readonly value: TValue;
	readonly label: string;
	readonly secondaryText?: string;
}

export interface AppColumnHeaderFilterProps<TValue extends string = string> {
	readonly title: string;
	readonly options: readonly ColumnHeaderFilterOption<TValue>[];
	readonly selectedValues: readonly TValue[];
	readonly onToggleValue: (value: TValue) => void;
	readonly onClear: () => void;
	readonly emptyLabel?: string;
	readonly align?: "start" | "center" | "end";
}

export function AppColumnHeaderFilter<TValue extends string = string>({
	title,
	options,
	selectedValues,
	onToggleValue,
	onClear,
	emptyLabel = "ไม่พบตัวเลือกสำหรับกรอง",
	align = "start",
}: AppColumnHeaderFilterProps<TValue>) {
	const baseId = useId();
	const selectedCount = selectedValues.length;
	const hasSelection = selectedCount > 0;

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant={hasSelection ? "secondary" : "ghost"}
						size="xs"
						aria-label={
							hasSelection
								? `กรอง${title} (เลือกอยู่ ${selectedCount} รายการ)`
								: `กรอง${title}`
						}
						className={cn(
							"-ml-2 h-8 gap-1 px-2 font-medium",
							hasSelection
								? "text-foreground"
								: "text-muted-foreground hover:text-foreground",
						)}
					>
						<span>{title}</span>
						{hasSelection ? (
							<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums">
								{selectedCount}
							</span>
						) : null}
						<ChevronDown
							className={cn(
								"size-4 shrink-0 transition-transform",
								hasSelection ? "text-primary" : "text-muted-foreground",
							)}
							aria-hidden="true"
						/>
					</Button>
				}
			/>
			<AppPopoverContent align={align} className="w-64 p-2">
				<div className="flex items-center justify-between gap-2 px-2 py-1">
					<span className="text-xs font-medium text-muted-foreground">
						กรองตาม{title}
					</span>
					{hasSelection ? (
						<Button
							type="button"
							variant="ghost"
							size="xs"
							onClick={onClear}
							className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
						>
							ล้าง
						</Button>
					) : null}
				</div>
				<Separator className="my-1" />
				{options.length === 0 ? (
					<p className="px-2 py-3 text-center text-xs text-muted-foreground">
						{emptyLabel}
					</p>
				) : (
					<div className="flex max-h-60 flex-col gap-1 overflow-y-auto py-1">
						{options.map((option) => {
							const checked = selectedValues.includes(option.value);
							const checkboxId = `${baseId}-${option.value}`;
							return (
								<label
									key={option.value}
									htmlFor={checkboxId}
									className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-accent hover:text-accent-foreground"
								>
									<Checkbox
										id={checkboxId}
										checked={checked}
										onCheckedChange={() => onToggleValue(option.value)}
									/>
									<span className="min-w-0 flex-1 truncate">
										{option.label}
									</span>
									{option.secondaryText ? (
										<span className="shrink-0 text-xs text-muted-foreground">
											{option.secondaryText}
										</span>
									) : null}
								</label>
							);
						})}
					</div>
				)}
			</AppPopoverContent>
		</Popover>
	);
}
