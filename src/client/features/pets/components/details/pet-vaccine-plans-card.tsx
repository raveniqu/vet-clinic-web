import { cn } from "cn";
import {
	AlertCircle,
	CalendarCheck,
	CalendarClock,
	CalendarPlus,
	CheckCircle2,
	ChevronDown,
	Clock,
	Pill,
	ShieldCheck,
	Syringe,
} from "lucide-react";
import {
	formatAppointmentSlotLabel,
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
	usePetVaccineBookContext,
} from "#/client/features/pets/contexts/pet-vaccine-book.context";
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
	AppCardFooter,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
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
		archivedPlans,
		visibleOverdueCount,
		visibleDueCount,
		onBookVaccineAppointment,
		onViewLinkedAppointment,
	} = usePetVaccineBookContext();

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
									className="items-start justify-between gap-4 border-0 shadow-sm inset-shadow-xs"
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
												className={`w-full sm:w-auto ${BUTTON_TRANSLUCENT_CLASSNAME}`}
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
													!isUrgent && BUTTON_TRANSLUCENT_CLASSNAME,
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

			{archivedPlans.length > 0 ? (
				<AppCardFooter className="flex-col items-stretch">
					<Collapsible className="w-full">
						<CollapsibleTrigger
							render={
								<Button
									type="button"
									variant="ghost"
									size="sm"
									className="w-full justify-between px-1 text-muted-foreground hover:bg-transparent hover:text-foreground"
								/>
							}
						>
							<span>
								แสดงแผนที่ข้ามหรือยกเลิก (
								<span className="tabular-nums">{archivedPlans.length}</span>{" "}
								รายการ)
							</span>
							<ChevronDown
								data-icon="inline-end"
								aria-hidden="true"
								className="transition-transform duration-200 in-data-open:rotate-180 motion-reduce:transition-none"
							/>
						</CollapsibleTrigger>

						<CollapsibleContent className="pt-4">
							<ItemGroup className="gap-2">
								{archivedPlans.map((plan) => (
									<Item
										key={plan.planId}
										variant="muted"
										size="sm"
										className="gap-4"
									>
										<ItemContent className="min-w-0 gap-2">
											<ItemTitle className="line-clamp-none flex gap-2 text-muted-foreground">
												<span>{plan.itemName}</span>
												<GhostBadge>
													{formatPlanUrgencyLabel(plan, referenceDate)}
												</GhostBadge>
												<GhostBadge>
													{formatCategoryLabel(plan.category)}
												</GhostBadge>
											</ItemTitle>
											<ItemDescription className="leading-relaxed">
												กำหนดเดิม{" "}
												<time
													dateTime={plan.plannedDueDate}
													className="tabular-nums"
												>
													{formatShortThaiDate(plan.plannedDueDate)}
												</time>
												{plan.skipOrCancelReason
													? ` · เหตุผล: ${plan.skipOrCancelReason}`
													: ""}
											</ItemDescription>
										</ItemContent>
									</Item>
								))}
							</ItemGroup>
						</CollapsibleContent>
					</Collapsible>
				</AppCardFooter>
			) : null}
		</AppCard>
	);
}
