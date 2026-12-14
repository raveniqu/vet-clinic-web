import {
	AlertTriangle,
	PawPrint,
	RotateCw,
	UserRoundPlus,
	X,
} from "lucide-react";
import { useAppointmentNewFieldOwner } from "#/client/features/appointments/hooks/appointment/use-appointment-new-field-owner";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppFieldError,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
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

export function AppointmentNewFieldOwner() {
	const {
		hasDraft,
		selectedPatient,
		selectedPetStatusMeta,
		isDirectoryLoading,
		isDirectoryError,
		refetchDirectory,
		comboboxController,
		clearSelectedPet,
		openCreateOwnerDialog,
		handleOpenNewPetDialog,
		petFieldError,
	} = useAppointmentNewFieldOwner();

	if (!hasDraft) return null;

	const snapshot = selectedPatient?.patientSnapshot ?? null;
	const hasSafetyAlerts = Boolean(
		selectedPatient &&
			(selectedPatient.allergies.length > 0 ||
				selectedPatient.chronicConditions.length > 0 ||
				selectedPatient.criticalAlerts.length > 0),
	);

	return (
		<AppFieldSet className="gap-4">
			<AppFieldLegend>
				<UserRoundPlus />
				<span>เจ้าของสัตว์เลี้ยง</span>
				<span className="text-destructive">*</span>
			</AppFieldLegend>

			{isDirectoryError ? (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถโหลดรายชื่อเจ้าของและสัตว์เลี้ยงได้"
					description="กรุณาลองโหลดข้อมูลใหม่อีกครั้งก่อนสร้างนัดหมาย"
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
				id="appointment-new-pet-search"
				label="เลือกสัตว์เลี้ยงหรือค้นหาเจ้าของในระบบ"
				description={
					isDirectoryLoading
						? "กำลังโหลดฐานข้อมูลเจ้าของและสัตว์เลี้ยง..."
						: "พิมพ์ชื่อสัตว์ รหัสสัตว์ ชื่อเจ้าของ หรือเบอร์โทร"
				}
				controller={comboboxController}
				actions={
					<div className="flex shrink-0 items-center gap-2">
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_IDLE}
							onClick={openCreateOwnerDialog}
						>
							<UserRoundPlus aria-hidden="true" />
							<span className="hidden sm:inline">เจ้าของใหม่</span>
						</Button>
						<Button
							type="button"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_IDLE}
							onClick={handleOpenNewPetDialog}
						>
							<PawPrint aria-hidden="true" />
							<span className="hidden sm:inline">เพิ่มสัตว์เลี้ยง</span>
						</Button>
					</div>
				}
			/>

			{snapshot && selectedPatient ? (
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
					<CardContent className="flex flex-col gap-2 px-4 text-xs">
						<p className="leading-relaxed text-muted-foreground">
							{snapshot.speciesName} · {snapshot.breedName} ·{" "}
							{snapshot.petAgeLabel}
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
								{selectedPatient.allergies.map((allergy) => (
									<NegativeBadge key={`allergy-${allergy}`}>
										<AlertTriangle aria-hidden="true" />
										<span>แพ้ยา/อาหาร: {allergy}</span>
									</NegativeBadge>
								))}
								{selectedPatient.chronicConditions.map((condition) => (
									<WarningBadge key={`cond-${condition}`}>
										โรคประจำตัว: {condition}
									</WarningBadge>
								))}
								{selectedPatient.criticalAlerts.map((alertText) => (
									<NegativeBadge key={`alert-${alertText}`}>
										{alertText}
									</NegativeBadge>
								))}
							</div>
						) : null}
					</CardContent>
				</Card>
			) : null}

			{selectedPetStatusMeta && !selectedPetStatusMeta.canBook ? (
				<AppAlert
					alertType="negative"
					title={`สัตว์เลี้ยงสถานะ "${selectedPetStatusMeta.label}" ไม่สามารถนัดหมายได้`}
					description="กรุณาเลือกสัตว์เลี้ยงอื่นที่มีสถานะปกติในระบบ"
				/>
			) : null}

			{petFieldError ? <AppFieldError>{petFieldError}</AppFieldError> : null}
		</AppFieldSet>
	);
}
