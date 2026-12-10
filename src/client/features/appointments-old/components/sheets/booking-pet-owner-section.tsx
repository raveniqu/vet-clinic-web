import { cn } from "cn";
import {
	AlertTriangle,
	PawPrint,
	Plus,
	ShieldAlert,
	UserRoundPlus,
	X,
} from "lucide-react";
import { useAppointmentBookingSheet } from "#/client/features/appointments-old/hooks/use-appointment-booking-sheet";
import { GhostBadge, WarningBadge } from "#/client/shared/components/app-badge";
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
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function BookingPetOwnerSection() {
	const {
		isEdit,
		petOwnerCombobox,
		selectedPetOption,
		selectedOwner,
		petCautionLabel,
		petStatusMeta,
		handleClearSelectedPet,
		handleOpenNewOwner,
		handleOpenNewPet,
		handleAddPetForSelectedOwner,
	} = useAppointmentBookingSheet();

	const isMobile = useIsMobile();

	return (
		<AppFieldSet className="gap-4" data-booking-section="pet">
			<AppFieldLegend className="flex items-center gap-2">
				<PawPrint className="size-4 text-primary" aria-hidden="true" />
				<span>
					สัตว์เลี้ยงและเจ้าของ <span className="text-destructive">*</span>
				</span>
			</AppFieldLegend>

			{selectedPetOption ? (
				<div className="flex flex-col gap-2">
					<Item className="gap-4 border-0 bg-primary/5 p-4 ring ring-primary/30">
						<ItemMedia variant="icon">
							<AppSpeciesIcon
								code={selectedPetOption.speciesGroup}
								className="size-5 text-primary"
							/>
						</ItemMedia>
						<ItemContent className="gap-2">
							<ItemTitle className="flex flex-wrap items-center gap-2 p-px text-sm font-semibold">
								<span>{selectedPetOption.petName}</span>
								<GhostBadge className="text-xs">
									{selectedPetOption.petCode}
								</GhostBadge>
								{petCautionLabel ? (
									<WarningBadge>{petCautionLabel}</WarningBadge>
								) : null}
								{!selectedPetOption.appointmentConsent ? (
									<GhostBadge>
										<ShieldAlert aria-hidden="true" />
										<span>งดแจ้งเตือน PDPA</span>
									</GhostBadge>
								) : null}
							</ItemTitle>
							<ItemDescription className="text-sm leading-relaxed">
								{selectedPetOption.speciesName} · {selectedPetOption.breedName}{" "}
								· อายุ {selectedPetOption.ageLabel}
								<br />
								เจ้าของ: {selectedPetOption.ownerName} (
								<span className="tabular-nums">
									{formatPhoneNumber(selectedPetOption.ownerPhone)}
								</span>
								)
							</ItemDescription>
						</ItemContent>
						{!isEdit ? (
							<ItemActions className="flex w-full flex-wrap items-center justify-end">
								<Button
									type="button"
									variant="ghost"
									className={BUTTON_TRANSLUCENT_CLASSNAME}
									size={isMobile ? "xs" : "sm"}
									onClick={handleAddPetForSelectedOwner}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มสัตว์อีกตัว</span>
								</Button>
								<Button
									type="button"
									variant="ghost"
									size={isMobile ? "xs" : "sm"}
									onClick={handleClearSelectedPet}
								>
									<X data-icon="inline-start" aria-hidden="true" />
									<span>เปลี่ยน</span>
								</Button>
							</ItemActions>
						) : null}
					</Item>

					{petStatusMeta && !petStatusMeta.canBook ? (
						<Alert variant="destructive" className="gap-2 has-[>svg]:gap-x-4">
							<AlertTriangle className="size-4" aria-hidden="true" />
							<AlertTitle className="text-sm font-semibold">
								สถานะสัตว์เลี้ยง “{petStatusMeta.label}”
							</AlertTitle>
							<AlertDescription className="text-sm leading-relaxed">
								ไม่สามารถสร้างนัดหมายให้สัตว์เลี้ยงที่ไม่ได้ใช้งานได้ กรุณาเลือกสัตว์เลี้ยงตัวอื่น
							</AlertDescription>
						</Alert>
					) : null}
				</div>
			) : (
				<div className="flex flex-col gap-4">
					{selectedOwner ? (
						<Item variant="outline" className="gap-4 bg-muted/40 p-4">
							<ItemContent className="gap-2">
								<ItemTitle className="text-sm font-semibold">
									เจ้าของที่เลือก: {selectedOwner.displayName}
								</ItemTitle>
								<ItemDescription className="text-sm leading-relaxed">
									เบอร์โทร{" "}
									<span className="font-mono tabular-nums">
										{formatPhoneNumber(selectedOwner.phoneNumber)}
									</span>{" "}
									— กด “เพิ่มสัตว์ใหม่” เพื่อลงทะเบียนสัตว์เลี้ยงให้เจ้าของนี้
								</ItemDescription>
							</ItemContent>
							<ItemActions>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleClearSelectedPet}
								>
									ล้างที่เลือก
								</Button>
							</ItemActions>
						</Item>
					) : null}

					<AppPetOwnerCombobox
						id="booking-pet-combobox"
						label="ค้นหาสัตว์เลี้ยง หรือเพิ่มลูกค้าใหม่เข้าระบบ"
						placeholder="คลิกหรือพิมพ์ชื่อสัตว์, รหัส PET-..., เจ้าของ หรือเบอร์โทร..."
						emptyMessage="ไม่พบข้อมูลที่ตรงกับคำค้นหา กด “+ เจ้าของใหม่” ด้านขวาได้เลย"
						description="หากเป็นลูกค้าใหม่ สามารถกด “+ เจ้าของใหม่” หรือ “+ เพิ่มสัตว์ใหม่” โดยข้อมูลวันเวลาที่เลือกไว้จะไม่สูญหาย"
						controller={petOwnerCombobox}
						actions={
							<>
								<Button
									type="button"
									variant="ghost"
									size={isMobile ? "icon" : "default"}
									className={cn("shrink-0", BUTTON_TRANSLUCENT_CLASSNAME)}
									onClick={handleOpenNewOwner}
								>
									<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
									<span className="sr-only md:not-sr-only">เจ้าของใหม่</span>
								</Button>
								<Button
									type="button"
									variant="ghost"
									size={isMobile ? "icon" : "default"}
									className={cn("shrink-0", BUTTON_TRANSLUCENT_CLASSNAME)}
									onClick={handleOpenNewPet}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span className="sr-only md:not-sr-only">เพิ่มสัตว์เลี้ยง</span>
								</Button>
							</>
						}
					/>
				</div>
			)}
		</AppFieldSet>
	);
}
