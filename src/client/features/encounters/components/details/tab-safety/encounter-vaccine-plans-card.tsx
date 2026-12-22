import {
	CalendarCheck,
	CalendarClock,
	Clock,
	Plus,
	ShieldCheck,
	SkipForward,
	Syringe,
} from "lucide-react";
import { useEncounterVaccinePlansCard } from "#/client/features/encounters/hooks/use-encounter-vaccine-plans-card";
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
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import {
	formatAppointmentSlotLabel,
	formatCategoryLabel,
	formatPlanUrgencyLabel,
	formatShortThaiDate,
} from "#/client/shared/helpers/clinical-vaccine-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterVaccinePlansCard() {
	const {
		activePlans,
		archivedFooterItems,
		referenceDate,
		visibleOverdueCount,
		visibleDueCount,
		isPetDeceased,
		canPrepareVaccinePlan,
		canRecordVaccination,
		canSkipVaccinePlan,
		openVaccinePlanSheet,
		openFulfillPlanSheet,
		openSkipPlanDialog,
		onViewLinkedAppointment,
	} = useEncounterVaccinePlansCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex flex-wrap items-center gap-2">
					<CalendarClock className="size-4 text-primary" aria-hidden="true" />
					<span>แผนวัคซีนและโปรแกรมป้องกันโรคที่วางไว้</span>
					{!isPetDeceased && visibleOverdueCount > 0 ? (
						<NegativeBadge className="tabular-nums">
							เลยกำหนด {visibleOverdueCount}
						</NegativeBadge>
					) : null}
					{!isPetDeceased && visibleDueCount > 0 ? (
						<WarningBadge className="tabular-nums">
							ครบกำหนด {visibleDueCount}
						</WarningBadge>
					) : null}
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					กด &ldquo;ฉีดตามแผนนี้&rdquo;
					เพื่อบันทึกการฉีดวัคซีนในเคสนี้พร้อมเชื่อมตารางติดตามนัดหมายอัตโนมัติ
				</AppCardDescription>
				{canPrepareVaccinePlan ? (
					<AppCardAction>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={openVaccinePlanSheet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>วางแผนล่วงหน้า</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-3">
				{activePlans.length === 0 ? (
					<div className="flex items-center gap-3 rounded-xl bg-muted p-4 text-sm leading-relaxed text-muted-foreground">
						<ShieldCheck
							className="size-5 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ไม่มีแผนวัคซีนหรือโปรแกรมป้องกันโรคที่รอรับบริการในหมวดหมู่นี้</span>
					</div>
				) : (
					<ItemGroup className="gap-3">
						{activePlans.map((plan) => (
							<Item key={plan.planId} variant="muted" className="gap-4">
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">{plan.itemName}</span>
										{plan.doseSequence ? (
											<GhostBadge>{plan.doseSequence}</GhostBadge>
										) : null}
										<InfoBadge>{formatCategoryLabel(plan.category)}</InfoBadge>
										{plan.planStatus === "OVERDUE" ? (
											<NegativeBadge>
												<Clock aria-hidden="true" />
												<span>
													{formatPlanUrgencyLabel(plan, referenceDate)}
												</span>
											</NegativeBadge>
										) : plan.planStatus === "DUE" ? (
											<WarningBadge>
												<Clock aria-hidden="true" />
												<span>
													{formatPlanUrgencyLabel(plan, referenceDate)}
												</span>
											</WarningBadge>
										) : (
											<GhostBadge>
												{formatPlanUrgencyLabel(plan, referenceDate)}
											</GhostBadge>
										)}
									</ItemTitle>

									<ItemDescription className="line-clamp-none text-sm leading-relaxed">
										ป้องกัน: {plan.targetDiseases}
									</ItemDescription>

									{plan.productNameSnapshot ? (
										<div className="flex flex-wrap items-center gap-2">
											<InfoBadge>
												สินค้าแนะนำจากคลัง: {plan.productNameSnapshot}
											</InfoBadge>
										</div>
									) : null}

									<div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
										<span>
											กำหนดฉีด: {formatShortThaiDate(plan.plannedDueDate)}
										</span>
										{plan.earliestValidDate || plan.latestValidDate ? (
											<span>
												ช่วงเวลาที่เหมาะสม:{" "}
												{formatShortThaiDate(plan.earliestValidDate)} ถึง{" "}
												{formatShortThaiDate(plan.latestValidDate)}
											</span>
										) : null}
										{plan.linkedAppointment ? (
											<Button
												type="button"
												size="xs"
												variant="outline"
												onClick={() => onViewLinkedAppointment(plan)}
											>
												<CalendarCheck
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span>
													นัดหมาย {plan.linkedAppointment.appointmentCode} (
													{formatAppointmentSlotLabel(
														plan.linkedAppointment.scheduledAt,
													)}
													)
												</span>
											</Button>
										) : null}
									</div>
								</ItemContent>

								{canRecordVaccination || canSkipVaccinePlan ? (
									<ItemActions className="flex flex-wrap gap-2">
										{canSkipVaccinePlan ? (
											<Button
												type="button"
												size="sm"
												variant="outline"
												onClick={() => openSkipPlanDialog(plan)}
											>
												<SkipForward
													data-icon="inline-start"
													aria-hidden="true"
												/>
												<span>ข้ามรอบนี้</span>
											</Button>
										) : null}
										{canRecordVaccination ? (
											<Button
												type="button"
												size="sm"
												onClick={() => openFulfillPlanSheet(plan)}
											>
												<Syringe data-icon="inline-start" aria-hidden="true" />
												<span>ฉีดตามแผนนี้</span>
											</Button>
										) : null}
									</ItemActions>
								) : null}
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>

			<AppCollapsibleArchivedFooter
				triggerPrefix="แสดงแผนที่เสร็จสิ้น ข้าม หรือยกเลิก"
				items={archivedFooterItems.map((item) => ({
					...item,
					badges: item.badges,
				}))}
			/>
		</AppCard>
	);
}
