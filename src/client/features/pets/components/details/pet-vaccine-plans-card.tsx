import { cn } from "cn";
import {
	AlertCircle,
	CalendarCheck,
	CalendarClock,
	CalendarPlus,
	CheckCircle2,
	Clock,
	Pill,
	ShieldCheck,
	Syringe,
} from "lucide-react";
import { usePetVaccineBookContext } from "#/client/features/pets/contexts/pet-vaccine-book.context";
import { usePetVaccineActions } from "#/client/features/pets/hooks/use-pet-vaccine-actions";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	formatAppointmentSlotLabel,
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { PetVaccinePlansArchivedFooter } from "./pet-vaccine-plans-archived-footer";

const PLAN_CATEGORY_ICON = {
	VACCINE: Syringe,
	DEWORMING: Pill,
	PARASITE_CONTROL: ShieldCheck,
} as const;

export function PetVaccinePlansCard() {
	const {
		isDeceased,
		referenceDate,
		activePlans,
		visibleOverdueCount,
		visibleDueCount,
	} = usePetVaccineBookContext();
	const { onBookVaccineAppointment, onViewLinkedAppointment } =
		usePetVaccineActions();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<CalendarClock className="size-4 text-primary" aria-hidden="true" />
					<span>แผนและกำหนดรับบริการ</span>
				</AppCardTitle>
				{!isDeceased && (visibleOverdueCount > 0 || visibleDueCount > 0) ? (
					<AppCardAction>
						{visibleOverdueCount > 0 ? (
							<NegativeBadge>
								<AlertCircle aria-hidden="true" />
								<span className="tabular-nums">
									เลยกำหนด {visibleOverdueCount}
								</span>
							</NegativeBadge>
						) : null}
						{visibleDueCount > 0 ? (
							<WarningBadge>
								<Clock aria-hidden="true" />
								<span className="tabular-nums">
									ใกล้ถึงกำหนด {visibleDueCount}
								</span>
							</WarningBadge>
						) : null}
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent>
				{activePlans.length === 0 ? (
					<Empty className="py-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<CheckCircle2 aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ไม่มีรายการค้างกำหนดในหมวดหมู่นี้</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								แผนวัคซีนหรือโปรแกรมป้องกันปรสิตที่สัตวแพทย์กำหนดไว้ในอนาคตจะแสดงที่นี่
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{activePlans.map((plan) => {
							const CategoryIcon = PLAN_CATEGORY_ICON[plan.category];
							const urgencyLabel = formatPlanUrgencyLabel(plan, referenceDate);
							const isUrgent =
								plan.planStatus === "OVERDUE" || plan.planStatus === "DUE";
							const linkedAppointment = plan.linkedAppointment;

							return (
								<Item
									key={plan.planId}
									variant="outline"
									className="items-start justify-between gap-4"
								>
									<div className="flex min-w-0 flex-1 items-start gap-4">
										<ItemMedia
											variant="icon"
											className="size-9 rounded-xl bg-primary/10 text-primary"
										>
											<CategoryIcon aria-hidden="true" />
										</ItemMedia>

										<ItemContent className="min-w-0 gap-2">
											<ItemTitle className="line-clamp-none flex flex-col items-start gap-2 lg:flex-row">
												<span>{plan.itemName}</span>
												<span className="flex flex-wrap gap-2">
													{plan.doseSequence ? (
														<GhostBadge>{plan.doseSequence}</GhostBadge>
													) : null}
													<GhostBadge>
														{formatCategoryLabel(plan.category)}
													</GhostBadge>
												</span>
											</ItemTitle>

											<ItemDescription className="leading-relaxed">
												ป้องกัน: {plan.targetDiseases}
											</ItemDescription>

											{plan.productNameSnapshot ? (
												<div className="flex flex-wrap items-center gap-2">
													<InfoBadge>
														สินค้าแนะนำ: {plan.productNameSnapshot}
													</InfoBadge>
												</div>
											) : null}

											<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
												{plan.planStatus === "OVERDUE" ? (
													<NegativeBadge>
														<AlertCircle aria-hidden="true" />
														<span className="tabular-nums">{urgencyLabel}</span>
													</NegativeBadge>
												) : plan.planStatus === "DUE" ? (
													<WarningBadge>
														<Clock aria-hidden="true" />
														<span className="tabular-nums">{urgencyLabel}</span>
													</WarningBadge>
												) : (
													<InfoBadge>
														<CalendarClock aria-hidden="true" />
														<span>{urgencyLabel}</span>
													</InfoBadge>
												)}

												<span className="text-muted-foreground">
													กำหนด:{" "}
													<time
														dateTime={plan.plannedDueDate}
														className="font-medium text-foreground tabular-nums"
													>
														{formatShortThaiDate(plan.plannedDueDate)}
													</time>
												</span>

												{plan.earliestValidDate && plan.latestValidDate ? (
													<span className="text-muted-foreground tabular-nums">
														ช่วงที่รับได้:{" "}
														{formatShortThaiDate(plan.earliestValidDate)} –{" "}
														{formatShortThaiDate(plan.latestValidDate)}
													</span>
												) : null}

												<span className="text-muted-foreground">
													วางแผนโดย {plan.plannedByName}
												</span>
											</div>
										</ItemContent>
									</div>

									<ItemActions className="w-full justify-end sm:w-auto sm:self-center">
										{isDeceased ? (
											<GhostBadge>ระงับการนัดหมาย</GhostBadge>
										) : linkedAppointment ? (
											<Button
												type="button"
												variant="ghost"
												size="sm"
												className={`w-full sm:w-auto ${BUTTON_TRANSLUCENT_HOVER}`}
												onClick={() =>
													onViewLinkedAppointment(
														linkedAppointment.appointmentCode,
													)
												}
											>
												<CalendarCheck
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span className="tabular-nums">
													นัดไว้{" "}
													{formatAppointmentSlotLabel(
														linkedAppointment.scheduledAt,
													)}
												</span>
											</Button>
										) : (
											<Button
												type="button"
												variant={isUrgent ? "default" : "ghost"}
												size="sm"
												className={cn(
													"w-full sm:w-auto",
													!isUrgent && BUTTON_TRANSLUCENT_HOVER,
												)}
												onClick={() => onBookVaccineAppointment(plan)}
											>
												<CalendarPlus
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span>
													{plan.category === "VACCINE"
														? "นัดหมายฉีดวัคซีน"
														: "นัดหมายรับบริการ"}
												</span>
											</Button>
										)}
									</ItemActions>
								</Item>
							);
						})}
					</ItemGroup>
				)}
			</AppCardContent>

			<PetVaccinePlansArchivedFooter />
		</AppCard>
	);
}
