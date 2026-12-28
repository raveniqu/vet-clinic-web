import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import {
	Bug,
	CalendarClock,
	CalendarPlus,
	Check,
	Copy,
	ExternalLink,
	FileText,
	FlaskConical,
	MessageSquareText,
	PhoneCall,
	Pill,
	Scissors,
	ShieldPlus,
	Stethoscope,
	Syringe,
	User,
	XCircle,
} from "lucide-react";
import { useAppointmentRecallCard } from "#/client/features/appointments/hooks/appointment/use-appointment-recall-card";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import type { AppointmentFollowUpTypeDto } from "#/shared/schemas/appointments/appointment-enums.schema";
import type { PetPreventiveCategoryDto } from "#/shared/schemas/pets/pet-enums.schema";

const FOLLOW_UP_TYPE_ICON: Record<AppointmentFollowUpTypeDto, LucideIcon> = {
	RECHECK: Stethoscope,
	SUTURE_REMOVAL: Scissors,
	LAB_RECHECK: FlaskConical,
	VACCINE_NEXT: Syringe,
	PHONE_CHECK: PhoneCall,
};

const PREVENTIVE_CATEGORY_ICON: Record<PetPreventiveCategoryDto, LucideIcon> = {
	VACCINE: Syringe,
	PARASITE_CONTROL: Bug,
	DEWORMING: Pill,
};

export function AppointmentRecallCard() {
	const {
		item,
		isPhoneCopied,
		handleCopyPhone,
		handleOpenContact,
		handleOpenClose,
		handleBookAppointment,
		handleOpenLinkedAppointment,
	} = useAppointmentRecallCard();

	const ItemIcon = item.followUpType
		? FOLLOW_UP_TYPE_ICON[item.followUpType]
		: item.preventiveCategory
			? PREVENTIVE_CATEGORY_ICON[item.preventiveCategory]
			: ShieldPlus;

	const UrgencyBadge =
		item.urgencyBucket === "OVERDUE"
			? NegativeBadge
			: item.urgencyBucket === "DUE_SOON"
				? WarningBadge
				: InfoBadge;

	const mediaToneClass =
		item.isDeceasedOrUnavailable || item.urgencyBucket === "OVERDUE"
			? "bg-destructive/10 text-destructive"
			: item.urgencyBucket === "DUE_SOON"
				? "bg-warning/15 text-yellow-700 dark:text-yellow-400"
				: "bg-info/10 text-blue-600 dark:text-blue-400";

	return (
		<Item className="flex-col items-stretch gap-3 border-0 p-4 shadow-md inset-shadow-xs dark:ring dark:ring-border">
			<div className="flex min-w-0 items-start gap-3">
				<ItemMedia
					variant="icon"
					className={cn("size-10 rounded-xl", mediaToneClass)}
				>
					<ItemIcon aria-hidden="true" />
				</ItemMedia>

				<ItemContent className="min-w-0 gap-2">
					<ItemTitle className="flex-wrap items-center gap-2 text-sm font-semibold sm:text-base">
						<span className="inline-flex items-center gap-2">
							<AppSpeciesIcon
								code={item.speciesGroup}
								className="size-4 shrink-0 text-primary"
							/>
							<span>{item.petName}</span>
						</span>
						<span className="text-xs font-normal text-muted-foreground tabular-nums">
							{item.petCode} · {item.speciesName} ({item.breedName})
						</span>
						<GhostBadge>{item.categoryLabel}</GhostBadge>
						<UrgencyBadge className="tabular-nums">
							{item.urgencyLabel}
						</UrgencyBadge>
						{!item.hasPdpaConsent ? (
							<WarningBadge>
								<PhoneCall aria-hidden="true" />
								<span>ต้องโทรเอง</span>
							</WarningBadge>
						) : null}
					</ItemTitle>

					<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
						<span className="inline-flex items-center gap-1 font-medium text-foreground">
							<User
								className="size-3 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span>{item.ownerName}</span>
						</span>

						<span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
							<PhoneCall
								className="size-3 shrink-0 text-muted-foreground"
								aria-hidden="true"
							/>
							<span>{item.formattedPhone}</span>
							{item.hasValidPhone ? (
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									onClick={handleCopyPhone}
									aria-label={
										isPhoneCopied
											? "คัดลอกเบอร์โทรแล้ว"
											: `คัดลอกเบอร์โทรของ ${item.ownerName}`
									}
								>
									{isPhoneCopied ? (
										<Check className="text-primary" aria-hidden="true" />
									) : (
										<Copy aria-hidden="true" />
									)}
								</Button>
							) : null}
						</span>

						<span className="inline-flex items-center gap-1 tabular-nums">
							<CalendarClock className="size-3 shrink-0" aria-hidden="true" />
							<span>กำหนด: {item.dueDateLabel}</span>
						</span>

						{item.validWindowLabel ? (
							<span className="tabular-nums">{item.validWindowLabel}</span>
						) : null}

						{item.vetShortName ? (
							<span className="inline-flex items-center gap-1">
								<Stethoscope className="size-3 shrink-0" aria-hidden="true" />
								<span>{item.vetShortName}</span>
							</span>
						) : null}

						{item.encounterNumber ? (
							<span className="inline-flex items-center gap-1 font-mono tabular-nums">
								<FileText className="size-3 shrink-0" aria-hidden="true" />
								<span>{item.encounterNumber}</span>
							</span>
						) : null}
					</div>

					<div className="flex flex-col gap-1 rounded-xl p-3 text-xs leading-relaxed ring ring-border">
						<p className="text-base leading-relaxed font-normal text-foreground">
							{item.title}
						</p>
						{item.subtitle ? (
							<p className="text-sm text-muted-foreground">{item.subtitle}</p>
						) : null}
						{item.contactLogNotes ? (
							<p className="inline-flex items-start gap-1 text-muted-foreground">
								<MessageSquareText
									className="mt-1 size-3 shrink-0"
									aria-hidden="true"
								/>
								<span className="text-sm">
									บันทึกล่าสุด:{" "}
									<span className="text-foreground">
										{item.contactLogNotes}
									</span>
								</span>
							</p>
						) : null}
					</div>

					{item.isDeceasedOrUnavailable ? (
						<AppAlert
							alertType="negative"
							title={`ไม่สามารถสร้างนัดหมายได้ (${item.petUnavailableLabel ?? "สถานะไม่พร้อม"})`}
							description="สัตว์เลี้ยงไม่อยู่ในสถานะที่สามารถนัดเข้าคลินิกได้ กรุณาตรวจสอบข้อมูลและปิดรายการหรือข้ามรอบนี้"
						/>
					) : null}
				</ItemContent>
			</div>

			<div className="flex flex-wrap items-center justify-end gap-2">
				{item.canCloseOrSkip && item.closeActionLabel ? (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={handleOpenClose}
						className={`gap-2 text-muted-foreground ${BUTTON_TRANSLUCENT_HOVER}`}
					>
						<XCircle className="size-4" aria-hidden="true" />
						<span>{item.closeActionLabel}</span>
					</Button>
				) : null}

				{item.linkedAppointmentId !== null && item.linkedAppointmentNumber ? (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={handleOpenLinkedAppointment}
						className="gap-2 tabular-nums"
					>
						<ExternalLink className="size-4" aria-hidden="true" />
						<span>ดูนัด {item.linkedAppointmentNumber}</span>
					</Button>
				) : null}

				{item.isPhoneCheckPrimary ? (
					<>
						{item.canBookAppointment ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleBookAppointment}
								className={`gap-2 ${BUTTON_TRANSLUCENT_HOVER}`}
							>
								<CalendarPlus className="size-4" aria-hidden="true" />
								<span>นัดเข้าตรวจ</span>
							</Button>
						) : null}
						{item.canRecordContact ? (
							<Button
								type="button"
								variant="default"
								size="sm"
								onClick={handleOpenContact}
								className="gap-2"
							>
								<PhoneCall className="size-4" aria-hidden="true" />
								<span>บันทึกผลโทร / ปิดเคส</span>
							</Button>
						) : null}
					</>
				) : (
					<>
						{item.canRecordContact ? (
							<Button
								type="button"
								variant="ghost"
								size="sm"
								onClick={handleOpenContact}
								className={`gap-2 ${BUTTON_TRANSLUCENT_HOVER}`}
							>
								<PhoneCall className="size-4" aria-hidden="true" />
								<span>บันทึกผลติดต่อ</span>
							</Button>
						) : null}
						{item.canBookAppointment ? (
							<Button
								type="button"
								variant="default"
								size="sm"
								onClick={handleBookAppointment}
								className="gap-2"
							>
								<CalendarPlus className="size-4" aria-hidden="true" />
								<span>จองนัดหมาย</span>
							</Button>
						) : null}
					</>
				)}
			</div>
		</Item>
	);
}
