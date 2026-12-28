import {
	ArrowRight,
	Copy,
	ExternalLink,
	MoreHorizontal,
	Pencil,
	Stethoscope,
} from "lucide-react";
import { useQueueDetailFooter } from "#/client/features/queues/hooks/use-queue-detail-footer";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import {
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { AppSheetFooter } from "#/client/shared/components/app-sheet";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function QueueDetailSheetFooter() {
	const {
		isEditMode,
		isInService,
		canEdit,
		queueNumber,
		entryTypeLabel,
		petName,
		hasKnownPetProfile,
		hasOverflowMenuItems,
		primaryTransition,
		secondaryTransitions,
		isPendingAction,
		enterEditMode,
		handleOpenOpd,
		handlePrimaryTransition,
		handleSelectTransition,
		handleCopyQueueNumber,
		handleOpenPetProfile,
		handleCloseSheet,
		handleCancelEdit,
	} = useQueueDetailFooter();

	return (
		<AppSheetFooter className="flex-row flex-wrap items-center justify-between bg-background">
			{isEditMode ? (
				<>
					<Button
						type="button"
						variant="ghost"
						disabled={isPendingAction}
						className={BUTTON_TRANSLUCENT_HOVER}
						onClick={handleCancelEdit}
					>
						ยกเลิกการแก้ไข
					</Button>
					<Button
						type="submit"
						form="queue-detail-edit-form"
						disabled={isPendingAction}
					>
						{isPendingAction ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
					</Button>
				</>
			) : (
				<>
					<div className="flex items-center gap-2">
						{hasOverflowMenuItems ? (
							<DropdownMenu>
								<DropdownMenuTrigger
									render={
										<Button
											type="button"
											variant="ghost"
											className={BUTTON_TRANSLUCENT_HOVER}
											size="icon-sm"
											aria-label={`ตัวเลือกเพิ่มเติมสำหรับคิว ${queueNumber}`}
										/>
									}
								>
									<MoreHorizontal aria-hidden="true" />
								</DropdownMenuTrigger>
								<AppDropdownMenuContent
									side="top"
									align="start"
									className="w-60"
								>
									<DropdownMenuGroup>
										<DropdownMenuLabel>
											{queueNumber} · {entryTypeLabel}
										</DropdownMenuLabel>
										{hasKnownPetProfile ? (
											<DropdownMenuItem onClick={handleOpenPetProfile}>
												<ExternalLink aria-hidden="true" />
												<span>เปิดโปรไฟล์ {petName}</span>
											</DropdownMenuItem>
										) : (
											<DropdownMenuItem disabled>
												<ExternalLink aria-hidden="true" />
												<span>เปิดโปรไฟล์ {petName} (ข้อมูลจำลอง)</span>
											</DropdownMenuItem>
										)}
										<DropdownMenuItem onClick={handleCopyQueueNumber}>
											<Copy aria-hidden="true" />
											<span>คัดลอกรหัสคิว</span>
										</DropdownMenuItem>
									</DropdownMenuGroup>

									{secondaryTransitions.length > 0 ? (
										<>
											<DropdownMenuSeparator />
											<DropdownMenuGroup>
												<DropdownMenuLabel>เปลี่ยนสถานะคิว</DropdownMenuLabel>
												{secondaryTransitions.map((action) => (
													<DropdownMenuItem
														key={action.status}
														variant={
															action.isDestructive ? "destructive" : "default"
														}
														onClick={() =>
															handleSelectTransition(action.status)
														}
													>
														{action.label}
													</DropdownMenuItem>
												))}
											</DropdownMenuGroup>
										</>
									) : null}
								</AppDropdownMenuContent>
							</DropdownMenu>
						) : null}

						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={handleCloseSheet}
						>
							ปิดหน้าต่าง
						</Button>
					</div>

					<div className="flex items-center gap-2">
						{canEdit ? (
							<Button
								type="button"
								variant="ghost"
								disabled={isPendingAction}
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={enterEditMode}
							>
								<Pencil data-icon="inline-start" aria-hidden="true" />
								<span>แก้ไข</span>
							</Button>
						) : null}

						{isInService ? (
							<Button
								type="button"
								disabled={isPendingAction}
								onClick={handleOpenOpd}
							>
								<Stethoscope data-icon="inline-start" aria-hidden="true" />
								<span>เปิดเวชระเบียน</span>
							</Button>
						) : primaryTransition ? (
							<Button
								type="button"
								disabled={isPendingAction}
								onClick={handlePrimaryTransition}
								variant="ghost"
								className={BUTTON_TRANSLUCENT_IDLE}
							>
								<span>{primaryTransition.label}</span>
								<ArrowRight data-icon="inline-end" aria-hidden="true" />
							</Button>
						) : null}
					</div>
				</>
			)}
		</AppSheetFooter>
	);
}
