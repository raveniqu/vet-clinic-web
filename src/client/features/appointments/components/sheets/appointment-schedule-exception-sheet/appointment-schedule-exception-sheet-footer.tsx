import { ArrowLeft, CalendarPlus, Loader2 } from "lucide-react";
import { useAppointmentScheduleExceptionFooter } from "#/client/features/appointments/hooks/appointment/use-appointment-schedule-exception-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";

export function AppointmentScheduleExceptionSheetFooter() {
	const {
		activeTab,
		formId,
		totalActiveCount,
		filteredActiveCount,
		hasActiveFilters,
		isCreatingException,
		isCancellingException,
		isCreateBlocked,
		createSubmitLabel,
		handleClose,
		handleOpenCreateTab,
		handleBackToList,
	} = useAppointmentScheduleExceptionFooter();

	if (activeTab === "create") {
		return (
			<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 bg-card/50 px-4 py-4 sm:px-6">
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isCreatingException}
					onClick={handleBackToList}
					className={BUTTON_TRANSLUCENT_HOVER}
				>
					<ArrowLeft data-icon="inline-start" aria-hidden="true" />
					<span>กลับหน้ารายการ</span>
				</Button>

				<Button
					type="submit"
					form={formId}
					disabled={isCreatingException || isCreateBlocked}
					className="gap-2"
				>
					{isCreatingException ? (
						<>
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							<span>กำลังบันทึก...</span>
						</>
					) : (
						<>
							<CalendarPlus className="size-4" aria-hidden="true" />
							<span>{createSubmitLabel}</span>
						</>
					)}
				</Button>
			</AppSheetFooter>
		);
	}

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-3 bg-card/50 px-4 py-4 sm:px-6">
			<span className="hidden text-muted-foreground tabular-nums sm:block sm:text-sm">
				{totalActiveCount === 0
					? "ยังไม่มีช่วงเวลาพิเศษที่ใช้งานอยู่"
					: hasActiveFilters
						? `แสดง ${filteredActiveCount} จากทั้งหมด ${totalActiveCount} รายการ`
						: `ใช้งานอยู่ทั้งหมด ${totalActiveCount} รายการ`}
			</span>

			<div className="flex w-full items-center justify-end gap-2 md:w-fit">
				<Button
					type="button"
					variant="ghost"
					className={BUTTON_TRANSLUCENT_HOVER}
					disabled={isCancellingException}
					onClick={handleClose}
				>
					ปิดหน้าต่าง
				</Button>
				<Button type="button" onClick={handleOpenCreateTab} className="gap-2">
					<CalendarPlus className="size-4" aria-hidden="true" />
					<span>เพิ่มช่วงเวลาพิเศษ</span>
				</Button>
			</div>
		</AppSheetFooter>
	);
}
