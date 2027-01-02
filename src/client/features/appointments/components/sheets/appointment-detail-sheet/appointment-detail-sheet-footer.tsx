import {
	CalendarClock,
	CalendarPlus,
	Check,
	ExternalLink,
	Loader2,
	MoreHorizontal,
	Pencil,
	Save,
	Stethoscope,
	X,
} from "lucide-react";
import type { DetailFooterPrimaryKind } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-footer";
import { useAppointmentDetailFooter } from "#/client/features/appointments/hooks/appointment/use-appointment-detail-footer";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

function renderFooterActionIcon(kind: DetailFooterPrimaryKind) {
	switch (kind) {
		case "start-service":
			return <Stethoscope className="size-4" aria-hidden="true" />;
		case "open-encounter":
		case "open-rescheduled":
			return <ExternalLink className="size-4" aria-hidden="true" />;
		case "rebook":
			return <CalendarPlus className="size-4" aria-hidden="true" />;
		case "reschedule":
			return <CalendarClock className="size-4" aria-hidden="true" />;
		case "complete-case":
			return <Check className="size-4" aria-hidden="true" />;
	}
}

export function AppointmentDetailSheetFooter() {
	const {
		hasAppointment,
		isEditMode,
		editFormId,
		isSavingEdit,
		isMutating,
		canEditDetails,
		primaryAction,
		secondaryAction,
		overflowActions,
		hasOverflowActions,
		handleEnterEdit,
		handleCancelEdit,
		handleClose,
		handlePrimaryClick,
		handleSecondaryClick,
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
					variant="ghost"
					disabled={isSavingEdit}
					onClick={handleCancelEdit}
					className={`gap-2 ${BUTTON_TRANSLUCENT_HOVER}`}
				>
					<X className="size-4" aria-hidden="true" />
					<span>ยกเลิกการแก้ไข</span>
				</Button>

				<Button
					type="submit"
					form={editFormId}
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
									size="icon"
									disabled={isMutating}
									aria-label="การดำเนินการเพิ่มเติม"
									className={BUTTON_TRANSLUCENT_HOVER}
								/>
							}
						>
							<MoreHorizontal className="size-4" aria-hidden="true" />
							<span className="sr-only">จัดการนัดหมาย</span>
						</DropdownMenuTrigger>
						<AppDropdownMenuContent align="start" className="w-auto min-w-56">
							{regularOverflow.map((item) =>
								item.disabled ? (
									<Tooltip key={item.kind}>
										<TooltipTrigger
											render={
												<span className="flex w-full cursor-not-allowed">
													<DropdownMenuItem
														disabled
														className="w-full opacity-60"
													>
														<span>{item.label}</span>
													</DropdownMenuItem>
												</span>
											}
										/>
										<TooltipContent side="right">
											{item.disabledTooltip ?? "ไม่สามารถดำเนินการได้ในขณะนี้"}
										</TooltipContent>
									</Tooltip>
								) : (
									<DropdownMenuItem
										key={item.kind}
										onClick={() => openDialog(item.kind)}
									>
										<span>{item.label}</span>
									</DropdownMenuItem>
								),
							)}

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
					className="lg:hidden"
				>
					ปิด
				</Button>
			</div>

			<div className="flex w-full items-center justify-between gap-2">
				{canEditDetails ? (
					<Button
						type="button"
						variant="outline"
						disabled={isMutating}
						onClick={handleEnterEdit}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						<Pencil className="size-4" aria-hidden="true" />
						<span>แก้ไข</span>
					</Button>
				) : null}

				{secondaryAction ? (
					<Button
						type="button"
						variant="outline"
						disabled={isMutating || secondaryAction.isPending}
						onClick={handleSecondaryClick}
						className={BUTTON_TRANSLUCENT_HOVER}
					>
						{secondaryAction.isPending ? (
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
						) : (
							renderFooterActionIcon(secondaryAction.kind)
						)}
						<span>{secondaryAction.label}</span>
					</Button>
				) : null}

				{primaryAction ? (
					<Button
						type="button"
						variant="default"
						disabled={isMutating || primaryAction.isPending}
						onClick={handlePrimaryClick}
					>
						{primaryAction.isPending ? (
							<Loader2 className="size-4 animate-spin" aria-hidden="true" />
						) : (
							renderFooterActionIcon(primaryAction.kind)
						)}
						<span>{primaryAction.label}</span>
					</Button>
				) : null}
			</div>
		</AppSheetFooter>
	);
}
