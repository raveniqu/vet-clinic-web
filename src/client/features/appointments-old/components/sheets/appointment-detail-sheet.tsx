import { Ban, MoreHorizontal, PencilLine, UserX } from "lucide-react";
import { AppointmentDetailTabProvider } from "#/client/features/appointments-old/contexts/appointment-detail-tab.context";
import { useAppointmentDetailSheet } from "#/client/features/appointments-old/hooks/use-appointment-detail-sheet";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { DetailSheetTabs } from "./detail-sheet-tabs";
import { DetailWorkflowStepper } from "./detail-workflow-stepper";

export function AppointmentDetailSheet() {
	const {
		isOpen,
		closeSheet,
		appointment,
		permissions,
		bookingMeta,
		bookingChannelLabel,
		dateHeading,
		timeRangeLabel,
		handleEditBooking,
		handleMarkNoShow,
		handleCancelBooking,
	} = useAppointmentDetailSheet();

	const hasOverflowActions = Boolean(
		permissions?.canMarkNoShow || permissions?.canCancel,
	);

	return (
		<AppointmentDetailTabProvider>
			<Sheet
				open={isOpen}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) closeSheet();
				}}
			>
				<AppSheetContent className="flex h-full w-full! flex-col gap-0 p-0 sm:max-w-xl">
					<SheetHeader className="gap-2 px-4 pt-6 pr-12 pb-3 text-left sm:px-6 sm:pr-16">
						<div className="flex flex-wrap items-center gap-2">
							<Badge variant="outline" className="font-mono text-xs">
								{appointment?.appointmentNumber ?? "—"}
							</Badge>
							{bookingMeta ? (
								bookingMeta.tone === "warning" ? (
									<WarningBadge>{bookingMeta.label}</WarningBadge>
								) : bookingMeta.tone === "info" ? (
									<InfoBadge>{bookingMeta.label}</InfoBadge>
								) : bookingMeta.tone === "success" ? (
									<SuccessBadge>{bookingMeta.label}</SuccessBadge>
								) : bookingMeta.tone === "negative" ? (
									<NegativeBadge>{bookingMeta.label}</NegativeBadge>
								) : (
									<GhostBadge>{bookingMeta.label}</GhostBadge>
								)
							) : null}
							{appointment?.linkedQueueNumber ? (
								<InfoBadge className="font-mono">
									คิว {appointment.linkedQueueNumber}
								</InfoBadge>
							) : null}
						</div>
						<SheetTitle className="text-base sm:text-lg">
							{appointment?.petName} — รายละเอียดนัดหมาย
						</SheetTitle>
						<SheetDescription className="text-sm leading-relaxed">
							{dateHeading} ·{" "}
							<span className="font-semibold text-foreground tabular-nums">
								{timeRangeLabel}
							</span>{" "}
							(จองผ่าน{bookingChannelLabel})
						</SheetDescription>
					</SheetHeader>

					<Separator />

					<DetailWorkflowStepper />

					<DetailSheetTabs />

					<Separator />

					<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
						<div className="flex flex-wrap items-center gap-2">
							{permissions?.canEditDetails ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={handleEditBooking}
								>
									<PencilLine data-icon="inline-start" aria-hidden="true" />
									<span>แก้ไขรายละเอียด</span>
								</Button>
							) : null}

							{hasOverflowActions ? (
								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<Button
												type="button"
												variant="outline"
												size="sm"
												aria-label="จัดการเพิ่มเติม"
											/>
										}
									>
										<MoreHorizontal
											data-icon="inline-start"
											aria-hidden="true"
										/>
										<span>จัดการเพิ่มเติม</span>
									</DropdownMenuTrigger>
									<DropdownMenuContent align="start" className="w-52">
										<DropdownMenuGroup>
											<DropdownMenuLabel>สถานะพิเศษ</DropdownMenuLabel>
											{permissions?.canMarkNoShow ? (
												<DropdownMenuItem
													className="gap-2"
													onClick={handleMarkNoShow}
												>
													<UserX aria-hidden="true" />
													<span>บันทึกไม่มาตามนัด</span>
												</DropdownMenuItem>
											) : null}
										</DropdownMenuGroup>

										{permissions?.canMarkNoShow && permissions?.canCancel ? (
											<DropdownMenuSeparator />
										) : null}

										{permissions?.canCancel ? (
											<DropdownMenuGroup>
												<DropdownMenuItem
													variant="destructive"
													className="gap-2"
													onClick={handleCancelBooking}
												>
													<Ban aria-hidden="true" />
													<span>ยกเลิกนัดหมาย</span>
												</DropdownMenuItem>
											</DropdownMenuGroup>
										) : null}
									</DropdownMenuContent>
								</DropdownMenu>
							) : null}
						</div>

						<Button
							type="button"
							variant="secondary"
							size="sm"
							onClick={closeSheet}
						>
							ปิด
						</Button>
					</div>
				</AppSheetContent>
			</Sheet>
		</AppointmentDetailTabProvider>
	);
}
