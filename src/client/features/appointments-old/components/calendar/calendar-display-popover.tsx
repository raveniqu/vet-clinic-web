import { cn } from "cn";
import { ChevronDown, Layers } from "lucide-react";
import { useCalendarDisplayPopover } from "#/client/features/appointments-old/hooks/use-calendar-display-popover";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Field,
	FieldGroup,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	Popover,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Switch } from "#/client/shared/shadcn/components/ui/switch";

export function CalendarDisplayPopover() {
	const {
		showScheduleOverlays,
		setShowScheduleOverlays,
		showInactiveAppointments,
		setShowInactiveAppointments,
		hasCustomDisplayState,
		legendItems,
	} = useCalendarDisplayPopover();

	return (
		<Popover>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size="sm"
						aria-label="ตั้งค่าชั้นข้อมูลและความหมายสีบริการ"
						className={cn(
							BUTTON_TRANSLUCENT_CLASSNAME,
							"shrink-0 gap-2",
							hasCustomDisplayState &&
								"bg-primary/10 text-primary inset-shadow-primary",
						)}
					/>
				}
			>
				<Layers
					data-icon="inline-start"
					className={cn(
						hasCustomDisplayState ? "text-primary" : "text-muted-foreground",
					)}
					aria-hidden="true"
				/>
				<span>ชั้นข้อมูล</span>
				<ChevronDown
					data-icon="inline-end"
					className={cn(
						hasCustomDisplayState ? "text-primary" : "text-muted-foreground",
					)}
					aria-hidden="true"
				/>
			</PopoverTrigger>

			<AppPopoverContent
				side="top"
				align="end"
				className="w-80 bg-popover/95 p-4"
			>
				<PopoverHeader className="gap-1">
					<PopoverTitle className="text-sm font-semibold">
						ชั้นข้อมูล
						<span className="xl:hidden">{" & ความหมายสีบริการ"}</span>
					</PopoverTitle>
					<PopoverDescription className="text-xs leading-relaxed">
						สลับการแสดงตารางเวร บล็อกเวลา และรายการที่จบแล้ว
					</PopoverDescription>
				</PopoverHeader>

				<div className="flex flex-col gap-4 pt-3">
					<FieldGroup className="gap-3">
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="calendar-toggle-overlays"
								className="text-sm font-normal text-foreground"
							>
								แสดงเวร / บล็อกเวลาหมอ
							</FieldLabel>
							<Switch
								id="calendar-toggle-overlays"
								checked={showScheduleOverlays}
								onCheckedChange={setShowScheduleOverlays}
							/>
						</Field>
						<Field
							orientation="horizontal"
							className="items-center justify-between gap-2"
						>
							<FieldLabel
								htmlFor="calendar-toggle-inactive"
								className="text-sm font-normal text-foreground"
							>
								แสดงรายการยกเลิก / เลื่อน
							</FieldLabel>
							<Switch
								id="calendar-toggle-inactive"
								checked={showInactiveAppointments}
								onCheckedChange={setShowInactiveAppointments}
							/>
						</Field>
					</FieldGroup>

					<div className="flex flex-col gap-3 xl:hidden">
						<Separator />

						<div className="flex flex-col gap-2">
							<span className="text-xs font-semibold text-muted-foreground">
								สีตามประเภทบริการ
							</span>
							<div className="grid grid-cols-2 gap-2">
								{legendItems.map((item) => (
									<div
										key={item.type}
										className="flex min-w-0 items-center gap-2 text-xs"
									>
										<span
											className={cn(
												"size-2 shrink-0 rounded-full",
												item.badgeDotClass,
											)}
											aria-hidden="true"
										/>
										<span className="truncate text-muted-foreground">
											{item.label}
										</span>
									</div>
								))}
							</div>
						</div>
					</div>
				</div>
			</AppPopoverContent>
		</Popover>
	);
}
