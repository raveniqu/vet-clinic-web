import { cn } from "cn";
import {
	AlertTriangle,
	CalendarCheck,
	ClockAlert,
	Dot,
	PawPrint,
	Plus,
	Siren,
	UserRoundPlus,
} from "lucide-react";
import { useWalkInPetSection } from "#/client/features/appointments-old/hooks/use-walk-in-pet-section";
import { formatThaiShortTime } from "#/client/features/appointments-old/models/queue.helpers";
import { InfoBadge, WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppPetOwnerCombobox } from "#/client/shared/components/app-pet-owner-combobox";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "#/client/shared/shadcn/components/ui/alert";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function WalkInPetSection() {
	const {
		petOwnerCombobox,
		selectedPetSummary,
		selectedPetSafetyNotice,
		selectedPetAppointment,
		selectedPetActiveQueue,
		selectedPetUnavailableLabel,
		overrideAppointmentGuard,
		selectedPetError,
		handleOpenNewClientModal,
		handleOpenEmergencyClientModal,
		handleClearSelectedPet,
		handleAddPetForSelectedOwner,
		handleCheckInAppointment,
		handleUnlockAppointmentWalkIn,
		handleOpenExistingQueue,
	} = useWalkInPetSection();

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<PawPrint aria-hidden="true" />
				<span>สัตว์เลี้ยงและเจ้าของ</span>
				<span className="font-bold text-destructive">*</span>
			</AppFieldLegend>

			{selectedPetSummary ? (
				<div className="flex flex-col gap-4">
					<Item
						variant="outline"
						className="gap-4 border-0 bg-primary/5 ring ring-primary/30"
					>
						<ItemMedia variant="icon">
							<AppSpeciesIcon
								code={selectedPetSummary.speciesGroup}
								className="size-5 text-primary"
							/>
						</ItemMedia>
						<ItemContent className="gap-2">
							<ItemTitle className="flex-wrap p-px">
								<span className="font-bold">{selectedPetSummary.petName}</span>
								<span className="flex items-center text-sm font-normal text-muted-foreground">
									({selectedPetSummary.speciesName}
									<Dot />
									{selectedPetSummary.breedName})
								</span>
								<InfoBadge>{selectedPetSummary.petCode}</InfoBadge>
								{selectedPetSummary.registrationCompleteness ===
								"EMERGENCY_MINIMAL" ? (
									<WarningBadge>ข้อมูลฉุกเฉินชั่วคราว</WarningBadge>
								) : null}
							</ItemTitle>
							<ItemDescription>
								เจ้าของ: {selectedPetSummary.ownerName} ·{" "}
								{formatPhoneNumber(selectedPetSummary.ownerContact)}
							</ItemDescription>
						</ItemContent>
						<ItemActions className="flex flex-wrap items-center">
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleAddPetForSelectedOwner}
							>
								<Plus data-icon="inline-start" aria-hidden="true" />
								<span>เพิ่มสัตว์อีกตัว</span>
							</Button>
							<Button
								type="button"
								variant="outline"
								size="sm"
								onClick={handleClearSelectedPet}
							>
								เปลี่ยน
							</Button>
						</ItemActions>
					</Item>

					{selectedPetSafetyNotice ? (
						<Alert className="gap-2 rounded-2xl has-[>svg]:gap-x-4">
							<AlertTriangle className="text-warning" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								ข้อควรระวังจากประวัติสัตว์เลี้ยง
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								{selectedPetSafetyNotice}
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetUnavailableLabel ? (
						<Alert
							variant="destructive"
							className="gap-2 rounded-2xl has-[>svg]:gap-x-4"
						>
							<AlertTriangle className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								ไม่สามารถเปิดคิวให้ {selectedPetSummary.petName} ได้
							</AlertTitle>
							<AlertDescription className="mt-2 text-sm leading-relaxed">
								สถานะในทะเบียนปัจจุบันคือ &ldquo;{selectedPetUnavailableLabel}
								&rdquo; กรุณาเปลี่ยนเลือกสัตว์เลี้ยงตัวอื่น
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetActiveQueue ? (
						<Alert className="gap-2 rounded-2xl bg-warning/10 has-[>svg]:gap-x-4">
							<ClockAlert className="size-4 text-warning" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								{selectedPetSummary.petName} อยู่ในคิว{" "}
								{selectedPetActiveQueue.queueNumber} แล้ว
							</AlertTitle>
							<AlertDescription className="mt-2 flex flex-col gap-4 text-sm leading-relaxed">
								<span>
									ไม่สามารถออกคิว Walk-in ซ้ำในวันเดียวกันได้
									หากต้องการดูหรือจัดการคิวเดิมให้เปิดจากหน้าต่างรายละเอียดคิว
								</span>
								<div className="flex flex-wrap items-center gap-2">
									<Button
										type="button"
										size="sm"
										variant="outline"
										onClick={() =>
											handleOpenExistingQueue(
												selectedPetActiveQueue.queueEntryId,
											)
										}
									>
										<span>ดูข้อมูลคิว {selectedPetActiveQueue.queueNumber}</span>
									</Button>
									<Button
										type="button"
										size="sm"
										variant="ghost"
										onClick={handleClearSelectedPet}
									>
										<span>เลือกสัตว์ตัวอื่น</span>
									</Button>
								</div>
							</AlertDescription>
						</Alert>
					) : null}

					{selectedPetAppointment && !selectedPetActiveQueue ? (
						<Alert className="gap-2 rounded-2xl bg-primary/5 has-[>svg]:gap-x-4">
							<CalendarCheck className="text-primary" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								{selectedPetSummary.petName} มีนัดหมายวันนี้เวลา{" "}
								{formatThaiShortTime(selectedPetAppointment.scheduledStartAt)}{" "}
								น.
							</AlertTitle>
							<AlertDescription className="mt-2 flex flex-col gap-4 text-sm leading-relaxed">
								<span>
									รหัสนัด {selectedPetAppointment.appointmentNumber} —{" "}
									{selectedPetAppointment.appointmentReason}
								</span>
								{!overrideAppointmentGuard ? (
									<div className="flex flex-wrap items-center gap-2">
										<Button
											type="button"
											size="sm"
											onClick={() =>
												handleCheckInAppointment(
													selectedPetAppointment.appointmentId,
												)
											}
										>
											<CalendarCheck
												data-icon="inline-start"
												aria-hidden="true"
											/>
											<span>
												เช็คอินตามนัดนี้เลย (
												{selectedPetAppointment.appointmentNumber})
											</span>
										</Button>
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={handleUnlockAppointmentWalkIn}
										>
											<span>เปิดเป็นคิว Walk-in แยกแทน</span>
										</Button>
									</div>
								) : (
									<span className="font-medium text-primary">
										ยืนยันเปิดคิว Walk-in แยกจากนัดหมายแล้ว —
										กรุณาระบุอาการและความเร่งด่วนด้านล่าง
									</span>
								)}
							</AlertDescription>
						</Alert>
					) : null}
				</div>
			) : (
				<AppPetOwnerCombobox
					id="walkin-pet-combobox"
					label="ค้นหาสัตว์เลี้ยง หรือเพิ่มลูกค้าใหม่เข้าระบบ"
					placeholder="คลิกหรือพิมพ์ชื่อสัตว์, รหัส PET-..., เจ้าของ หรือเบอร์โทร..."
					emptyMessage="ไม่พบข้อมูลที่ตรงกับคำค้นหา กด “+ ลูกค้าใหม่” ด้านขวาได้เลย"
					description="คลิกที่ช่องเพื่อเลือกจากทะเบียน หรือกด “+ ลูกค้าใหม่” เพื่อเปิดหน้าต่างลงทะเบียน"
					error={selectedPetError}
					controller={petOwnerCombobox}
					actions={
						<>
							<Button
								type="button"
								variant="outline"
								className={cn("shrink-0", BUTTON_TRANSLUCENT_CLASSNAME)}
								onClick={handleOpenNewClientModal}
							>
								<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
								<span className="sr-only md:not-sr-only">ลูกค้าใหม่</span>
							</Button>
							<Button
								type="button"
								variant="destructive"
								className={cn(
									BUTTON_TRANSLUCENT_CLASSNAME,
									"shrink-0 bg-destructive/10 inset-shadow-destructive dark:ring-0",
								)}
								onClick={handleOpenEmergencyClientModal}
							>
								<Siren data-icon="inline-start" aria-hidden="true" />
								<span className="sr-only md:not-sr-only">ฉุกเฉิน</span>
							</Button>
						</>
					}
				/>
			)}
		</AppFieldSet>
	);
}
