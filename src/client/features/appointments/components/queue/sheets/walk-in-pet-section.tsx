import { cn } from "cn";
import {
	AlertTriangle,
	CalendarCheck,
	PawPrint,
	RotateCw,
	Search,
	Siren,
	UserRoundPlus,
	X,
} from "lucide-react";
import { useWalkInPetSection } from "#/client/features/appointments/hooks/queue/use-walk-in-pet-section";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { AppPetOwnerCombobox } from "#/client/shared/components/app-pet-owner-combobox";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { formatPhoneNumber } from "#/client/shared/helpers/formatters";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";

export function WalkInPetSection() {
	const {
		selectedPet,
		clearSelectedPet,
		lockReason,
		existingActiveQueue,
		pendingTodayAppointment,
		isDirectoryLoading,
		isDirectoryError,
		refetchDirectory,
		comboboxController,
		isCheckingIn,
		clinicalSafetyPromotionNote,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		handleOpenExistingQueue,
		handleCheckInPendingAppointment,
		handleOpenEmergencyModal,
	} = useWalkInPetSection();

	const snapshot = selectedPet?.petSnapshot ?? null;
	const hasSafetyAlerts = Boolean(
		snapshot &&
			(snapshot.clinicalSafety.allergies.length > 0 ||
				snapshot.clinicalSafety.chronicConditions.length > 0 ||
				snapshot.clinicalSafety.criticalAlerts.length > 0),
	);

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend className="w-full">
				<span className="flex w-full items-center gap-2">
					<Search aria-hidden="true" />
					<span>ค้นหาสัตว์เลี้ยง / เจ้าของ</span>
				</span>
				<Button
					type="button"
					variant="destructive"
					size="xs"
					onClick={handleOpenEmergencyModal}
					className={cn("mr-auto", BUTTON_TRANSLUCENT_DESTRUCTIVE_HOVER)}
				>
					<Siren aria-hidden="true" className="stroke-destructive" />
					<span>เปิดคิวฉุกเฉินด่วน</span>
				</Button>
			</AppFieldLegend>

			{isDirectoryError ? (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถโหลดรายชื่อสัตว์เลี้ยงและเจ้าของได้"
					description="กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือใช้ช่องทางฉุกเฉินด่วน"
					actions={
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={() => void refetchDirectory()}
						>
							<RotateCw aria-hidden="true" />
							<span>ลองใหม่</span>
						</Button>
					}
				/>
			) : null}

			<AppPetOwnerCombobox
				id="walk-in-pet-search"
				label="เลือกสัตว์เลี้ยงหรือค้นหาเจ้าของในระบบ"
				description={
					isDirectoryLoading
						? "กำลังโหลดฐานข้อมูลสัตว์เลี้ยงและเจ้าของ..."
						: "พิมพ์ชื่อสัตว์ รหัสสัตว์ ชื่อเจ้าของ หรือเบอร์โทร"
				}
				controller={comboboxController}
				actions={
					<div className="flex shrink-0 items-center gap-2">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_IDLE}
							size="sm"
							onClick={openCreateOwnerDialog}
						>
							<UserRoundPlus aria-hidden="true" />
							<span className="hidden sm:inline">เจ้าของใหม่</span>
						</Button>
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_IDLE}
							size="sm"
							onClick={handleOpenNewPetDialog}
						>
							<PawPrint aria-hidden="true" />
							<span className="hidden sm:inline">เพิ่มสัตว์เลี้ยง</span>
						</Button>
					</div>
				}
			/>

			{snapshot ? (
				<Card size="sm" className="gap-3 rounded-2xl py-4 shadow-none">
					<CardHeader className="flex flex-row items-start justify-between gap-2 px-4">
						<div className="flex min-w-0 flex-col gap-1">
							<CardTitle className="flex flex-wrap items-center gap-2 text-sm leading-snug">
								<AppSpeciesIcon
									code={snapshot.speciesGroup}
									className="size-4 shrink-0 text-primary"
								/>
								<span>{snapshot.petName}</span>
								<GhostBadge>{snapshot.petCode}</GhostBadge>
								{snapshot.registrationCompleteness === "EMERGENCY_MINIMAL" ? (
									<WarningBadge>ประวัติฉุกเฉินชั่วคราว</WarningBadge>
								) : null}
							</CardTitle>
						</div>
						<Button
							type="button"
							variant="ghost"
							size="icon-xs"
							aria-label="ล้างสัตว์เลี้ยงที่เลือก"
							onClick={clearSelectedPet}
						>
							<X aria-hidden="true" />
						</Button>
					</CardHeader>

					<CardContent className="flex flex-col gap-2 px-4">
						<p className="leading-relaxed text-muted-foreground">
							{snapshot.speciesName} · {snapshot.breedName} ·{" "}
							{snapshot.petDemographics.ageLabel}
							{snapshot.petDemographics.initialWeightKg !== null
								? ` · ${snapshot.petDemographics.initialWeightKg} กก.`
								: ""}
						</p>
						<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
							<span>
								เจ้าของ:{" "}
								<strong className="font-medium text-foreground">
									{snapshot.ownerName}
								</strong>
							</span>
							<span className="tabular-nums">
								{formatPhoneNumber(snapshot.ownerPhone)}
							</span>
						</div>

						{hasSafetyAlerts ? (
							<div className="flex flex-wrap gap-2">
								{snapshot.clinicalSafety.allergies.map((allergy) => (
									<NegativeBadge key={`allergy-${allergy}`}>
										<AlertTriangle aria-hidden="true" />
										<span>แพ้ยา/อาหาร: {allergy}</span>
									</NegativeBadge>
								))}
								{snapshot.clinicalSafety.chronicConditions.map((condition) => (
									<WarningBadge key={`cond-${condition}`}>
										โรคประจำตัว: {condition}
									</WarningBadge>
								))}
								{snapshot.clinicalSafety.criticalAlerts.map((alertText) => (
									<NegativeBadge key={`alert-${alertText}`}>
										{alertText}
									</NegativeBadge>
								))}
							</div>
						) : clinicalSafetyPromotionNote ? (
							<p className="text-xs leading-relaxed text-muted-foreground">
								{clinicalSafetyPromotionNote}
							</p>
						) : null}
					</CardContent>
				</Card>
			) : null}

			{lockReason === "UNAVAILABLE" ? (
				<AppAlert
					alertType="negative"
					title="สัตว์เลี้ยงสถานะไม่พร้อมใช้งาน"
					description="ไม่สามารถเปิดคิวตรวจสำหรับสัตว์เลี้ยงที่มีสถานะยุติการรักษาหรือเสียชีวิตได้"
				/>
			) : null}

			{lockReason === "IN_QUEUE" && existingActiveQueue ? (
				<AppAlert
					alertType="warning"
					title={`สัตว์เลี้ยงมีคิว ${existingActiveQueue.queueNumber} อยู่ในกระดานแล้ว`}
					description="ไม่สามารถเปิดคิวซ้ำในเวลาเดียวกันได้ กรุณาจัดการผ่านคิวเดิม"
					actions={
						<Button
							type="button"
							variant="outline"
							size="xs"
							onClick={handleOpenExistingQueue}
						>
							เปิดดูคิว {existingActiveQueue.queueNumber}
						</Button>
					}
				/>
			) : null}

			{lockReason === "HAS_APPOINTMENT" && pendingTodayAppointment ? (
				<AppAlert
					alertType="info"
					title={`มีนัดหมายวันนี้ (${pendingTodayAppointment.appointmentNumber})`}
					description={`นัดเวลา ${pendingTodayAppointment.appointmentReason} — แนะนำเช็คอินจากนัดหมายเพื่อให้เชื่อมโยงกับตารางนัด`}
					actions={
						<Button
							type="button"
							variant="default"
							size="xs"
							disabled={isCheckingIn}
							onClick={() => void handleCheckInPendingAppointment()}
						>
							<CalendarCheck aria-hidden="true" />
							<span>{isCheckingIn ? "กำลังเช็คอิน..." : "เช็คอินจากนัดหมายวันนี้"}</span>
						</Button>
					}
				/>
			) : null}
		</AppFieldSet>
	);
}
