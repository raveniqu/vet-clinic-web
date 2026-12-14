import { Clock, ClockFading } from "lucide-react";
import { usePetEstimatedAgePopover } from "#/client/features/pets/hooks/use-pet-estimated-age-popover";
import { AppFieldLabel } from "#/client/shared/components/app-field";
import { AppInput } from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Popover,
	PopoverHeader,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

export function PetEstimatedAgePopover() {
	const {
		isMobile,
		isApproxOpen,
		tempYears,
		tempMonths,
		tempEstimatedDob,
		handleOpenApproxChange,
		handleTempYearsChange,
		handleTempMonthsChange,
		handleApplyApproxAge,
		handleCancelApprox,
	} = usePetEstimatedAgePopover();

	return (
		<Popover open={isApproxOpen} onOpenChange={handleOpenApproxChange}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						size="default"
						variant="ghost"
						className={`shrink-0 ${BUTTON_TRANSLUCENT_HOVER}`}
					/>
				}
			>
				<ClockFading data-icon="inline-start" aria-hidden="true" />
				<span>ประมาณ</span>
			</PopoverTrigger>
			<AppPopoverContent align="end" side="top" className="w-72 p-4">
				<PopoverHeader className="flex flex-row items-center justify-between gap-2 pb-1">
					<div className="flex items-center gap-2 truncate font-semibold text-foreground">
						<Clock
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span className="text-sm">คำนวณวันเกิดโดยประมาณ</span>
					</div>
					<Badge variant="secondary" className="tabular-nums">
						{formatThaiShortDate(tempEstimatedDob)}
					</Badge>
				</PopoverHeader>
				<p className="pb-2 text-xs leading-relaxed text-muted-foreground">
					ระบุอายุโดยประมาณของสัตว์เลี้ยงเพื่อคำนวณวันเกิดอัตโนมัติ
				</p>
				<div className="grid grid-cols-2 gap-4 pb-4">
					<div className="flex flex-col gap-2">
						<AppFieldLabel htmlFor="estimated-years">ปี</AppFieldLabel>
						<AppInput
							id="estimated-years"
							type="number"
							inputMode="numeric"
							min={0}
							max={50}
							value={tempYears || ""}
							placeholder="0"
							onChange={handleTempYearsChange}
							className="h-8 text-sm"
						/>
					</div>
					<div className="flex flex-col gap-2">
						<AppFieldLabel htmlFor="estimated-months">เดือน</AppFieldLabel>
						<AppInput
							id="estimated-months"
							type="number"
							inputMode="numeric"
							min={0}
							max={11}
							value={tempMonths || ""}
							placeholder="0"
							onChange={handleTempMonthsChange}
							className="h-8 text-sm"
						/>
					</div>
				</div>
				<Separator />
				<div className="flex items-center justify-end gap-2 pt-4">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_HOVER}
						size={isMobile ? "xs" : "sm"}
						onClick={handleCancelApprox}
					>
						ยกเลิก
					</Button>
					<Button
						type="button"
						variant="default"
						size={isMobile ? "xs" : "sm"}
						onClick={handleApplyApproxAge}
					>
						นำไปใช้
					</Button>
				</div>
			</AppPopoverContent>
		</Popover>
	);
}
