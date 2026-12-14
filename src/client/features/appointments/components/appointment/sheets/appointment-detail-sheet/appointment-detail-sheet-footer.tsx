import { Check, Loader2, MoreHorizontal, Pencil, Save, X } from "lucide-react";
import { useAppointmentDetailFooter } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-footer";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentDetailSheetFooter() {
	const {
		hasAppointment,
		isEditMode,
		editFormId,
		isSavingEdit,
		isMutating,
		canEditDetails,
		primaryAction,
		overflowActions,
		hasOverflowActions,
		handleEnterEdit,
		handleCancelEdit,
		handleClose,
		handlePrimaryClick,
		openDialog,
	} = useAppointmentDetailFooter();

	if (!hasAppointment) {
		return (
			<AppSheetFooter className="flex-row justify-end px-6 py-4">
				<Button type="button" variant="outline" onClick={handleClose}>
					ปิดหน้าต่าง
				</Button>
			</AppSheetFooter>
		);
	}

	if (isEditMode) {
		return (
			<AppSheetFooter className="flex-row items-center justify-end gap-2 px-6 py-4">
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={isSavingEdit}
					onClick={handleCancelEdit}
					className="gap-2"
				>
					<X className="size-4" aria-hidden="true" />
					<span>ยกเลิกการแก้ไข</span>
				</Button>

				<Button
					type="submit"
					form={editFormId}
					size="sm"
					disabled={isSavingEdit}
					className="gap-2"
				>
					{isSavingEdit ? (
						<>
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
							<span>กำลังบันทึก...</span>
						</>
					) : (
						<>
							<Save className="size-4" aria-hidden="true" />
							<span>บันทึกการแก้ไข</span>
						</>
					)}
				</Button>
			</AppSheetFooter>
		);
	}

	const regularOverflow = overflowActions.filter((item) => !item.destructive);
	const destructiveOverflow = overflowActions.filter(
		(item) => item.destructive,
	);

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between gap-2 px-6 py-4">
			<div className="flex items-center gap-2">
				{hasOverflowActions ? (
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={isMutating}
									aria-label="การดำเนินการเพิ่มเติม"
									className="gap-1"
								/>
							}
						>
							<MoreHorizontal className="size-4" aria-hidden="true" />
							<span className="hidden sm:inline">จัดการนัดหมาย</span>
						</DropdownMenuTrigger>
						<AppDropdownMenuContent align="start" className="w-auto min-w-56">
							{regularOverflow.map((item) => (
								<DropdownMenuItem
									key={item.kind}
									onClick={() => openDialog(item.kind)}
								>
									<span>{item.label}</span>
								</DropdownMenuItem>
							))}

							{regularOverflow.length > 0 && destructiveOverflow.length > 0 ? (
								<DropdownMenuSeparator />
							) : null}

							{destructiveOverflow.map((item) => (
								<DropdownMenuItem
									key={item.kind}
									variant="destructive"
									onClick={() => openDialog(item.kind)}
								>
									<span>{item.label}</span>
								</DropdownMenuItem>
							))}
						</AppDropdownMenuContent>
					</DropdownMenu>
				) : null}

				<Button
					type="button"
					variant="ghost"
					size="sm"
					disabled={isMutating}
					onClick={handleClose}
				>
					ปิด
				</Button>
			</div>

			<div className="flex items-center gap-2">
				{canEditDetails ? (
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={isMutating}
						onClick={handleEnterEdit}
						className="gap-2"
					>
						<Pencil className="size-4" aria-hidden="true" />
						<span>แก้ไข</span>
					</Button>
				) : null}

				{primaryAction ? (
					<Button
						type="button"
						variant="default"
						size="sm"
						disabled={isMutating || primaryAction.isPending}
						onClick={handlePrimaryClick}
						className="gap-2"
					>
						{primaryAction.isPending ? (
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
						) : (
							<Check className="size-4" aria-hidden="true" />
						)}
						<span>{primaryAction.label}</span>
					</Button>
				) : null}
			</div>
		</AppSheetFooter>
	);
}
