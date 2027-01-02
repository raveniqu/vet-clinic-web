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
import { useWalkInPetSection } from "#/client/features/appointments/hooks/appointment/use-walk-in-pet-section";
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

export function AppointmentWalkInPetSection() {
	const {
		selectedPet,
		clearSelectedPet,
		lockReason,
		existingInServiceAppointment,
		pendingTodayAppointment,
		isDirectoryLoading,
		isDirectoryError,
		refetchDirectory,
		comboboxController,
		isStartingService,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		handleOpenExistingAppointment,
		handleStartPendingAppointment,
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
					<span>รับเคสฉุกเฉินด่วน</span>
				</Button>
			</AppFieldLegend>

			{isDirectoryError ? (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถโหลดรายชื่อสัตว์เลี้ยงและเจ้าของได้"
					description="กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือใช้ช่องทางรับเคสฉุกเฉินด่วน"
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
						<p className="text-sm leading-relaxed text-muted-foreground">
							{snapshot.speciesName} · {snapshot.breedName} ·{" "}
							{snapshot.petDemographics.ageLabel}
							{snapshot.petDemographics.initialWeightKg !== null
								? ` · ${snapshot.petDemographics.initialWeightKg} กก.`
								: ""}
						</p>
						<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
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
						) : null}
					</CardContent>
				</Card>
			) : null}

			{lockReason === "UNAVAILABLE" ? (
				<AppAlert
					alertType="negative"
					title="สัตว์เลี้ยงสถานะไม่พร้อมใช้งาน"
					description="ไม่สามารถเปิดเคสตรวจสำหรับสัตว์เลี้ยงที่มีสถานะยุติการรักษาหรือเสียชีวิตได้"
				/>
			) : null}

			{lockReason === "IN_SERVICE" && existingInServiceAppointment ? (
				<AppAlert
					alertType="warning"
					actionLayout="bottom"
					title={`สัตว์เลี้ยงกำลังเข้าตรวจอยู่ (${existingInServiceAppointment.linkedEncounterNumber ?? existingInServiceAppointment.appointmentNumber})`}
					description="ไม่สามารถเปิดเคสซ้ำในวันเดียวกันได้ กรุณาจัดการผ่านรายการเดิม"
					actions={
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={handleOpenExistingAppointment}
						>
							เปิดดูใบนัด {existingInServiceAppointment.appointmentNumber}
						</Button>
					}
				/>
			) : null}

			{lockReason === "HAS_APPOINTMENT" && pendingTodayAppointment ? (
				<AppAlert
					alertType="info"
					actionLayout="bottom"
					title={`มีนัดหมายวันนี้ (${pendingTodayAppointment.appointmentNumber})`}
					description={`เหตุผลนัด: ${pendingTodayAppointment.appointmentReason} — แนะนำส่งเข้าตรวจจากนัดหมายเดิมเพื่อไม่ให้ข้อมูลซ้ำซ้อน`}
					actions={
						<Button
							type="button"
							variant="default"
							size="sm"
							disabled={isStartingService}
							onClick={() => void handleStartPendingAppointment()}
						>
							<CalendarCheck aria-hidden="true" />
							<span>
								{isStartingService
									? "กำลังส่งเข้าตรวจ..."
									: "ส่งเข้าตรวจจากนัดหมายวันนี้"}
							</span>
						</Button>
					}
				/>
			) : null}
		</AppFieldSet>
	);
}
