import {
	Activity,
	AlertCircle,
	ArrowUpRight,
	CheckCircle2,
	ChevronDown,
	ChevronRight,
	ClipboardList,
	HeartPulse,
	HelpCircle,
	ShieldCheck,
	Stethoscope,
} from "lucide-react";
import {
	formatConditionSeverityLabel,
	formatConditionStatusLabel,
	formatDataSourceLabel,
	formatSafetyLongDate,
	formatSafetyShortDate,
	usePetAllergyRecordsContext,
} from "#/client/features/pets/contexts/pet-allergy-records.context";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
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
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function PetChronicConditionsCard() {
	const {
		conditionAssessmentStatus,
		lastReviewedAt,
		lastReviewedByName,
		activeConditions,
		resolvedConditions,
		hasSevereCondition,
		openConditionDetail,
		onOpenMedicalRecord,
	} = usePetAllergyRecordsContext();

	return (
		<AppCard className="h-full">
			<AppCardHeader className="flex items-center">
				<AppCardTitle>
					<HeartPulse className="size-4 text-primary" aria-hidden="true" />
					<span>โรคประจำตัวและโรคเรื้อรัง</span>
				</AppCardTitle>
				<AppCardAction>
					{conditionAssessmentStatus === "UNASSESSED" ? (
						<WarningBadge>
							<ClipboardList aria-hidden="true" />
							<span>ยังไม่ประเมิน</span>
						</WarningBadge>
					) : conditionAssessmentStatus === "NO_KNOWN_CONDITIONS" ? (
						<SuccessBadge>
							<ShieldCheck aria-hidden="true" />
							<span>ไม่พบโรคประจำตัว</span>
						</SuccessBadge>
					) : hasSevereCondition ? (
						<NegativeBadge className="tabular-nums">
							<Activity aria-hidden="true" />
							<span>{activeConditions.length} รายการ</span>
						</NegativeBadge>
					) : activeConditions.length > 0 ? (
						<InfoBadge className="tabular-nums">
							<Activity aria-hidden="true" />
							<span>{activeConditions.length} รายการ</span>
						</InfoBadge>
					) : (
						<GhostBadge>0 รายการ</GhostBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent>
				{conditionAssessmentStatus === "UNASSESSED" ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ClipboardList aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่ได้บันทึกการซักประวัติโรคประจำตัว</EmptyTitle>
							<EmptyDescription className="max-w-sm leading-relaxed">
								สอบถามประวัติโรคเรื้อรังหรือภาวะสุขภาพเดิมจากเจ้าของสัตว์เพื่อประกอบการตรวจรักษาและเลือกใช้ยาอย่างปลอดภัย
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								className={BUTTON_TRANSLUCENT_CLASSNAME}
								onClick={onOpenMedicalRecord}
							>
								<Stethoscope data-icon="inline-start" aria-hidden="true" />
								<span>ไปบันทึกในเวชระเบียน</span>
								<ArrowUpRight data-icon="inline-end" aria-hidden="true" />
							</Button>
						</EmptyContent>
					</Empty>
				) : conditionAssessmentStatus === "NO_KNOWN_CONDITIONS" ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon" className="bg-success/10 text-success">
								<ShieldCheck aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยืนยันแล้ว: ไม่พบโรคประจำตัวหรือโรคเรื้อรัง</EmptyTitle>
							<EmptyDescription className="max-w-sm leading-relaxed">
								ไม่พบโรคประจำตัวหรือภาวะเรื้อรังที่ต้องติดตามเป็นพิเศษจากการตรวจประเมินล่าสุด
								{lastReviewedAt ? (
									<>
										{" เมื่อ "}
										<time
											dateTime={lastReviewedAt}
											className="font-medium text-foreground tabular-nums"
										>
											{formatSafetyLongDate(lastReviewedAt)}
										</time>
									</>
								) : null}
								{lastReviewedByName ? ` โดย ${lastReviewedByName}` : ""}
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : activeConditions.length === 0 ? (
					<Empty className="py-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShieldCheck aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ไม่มีโรคเรื้อรังที่อยู่ระหว่างการรักษา</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								โรคประจำตัวก่อนหน้านี้รักษาหายหรือสิ้นสุดการติดตามแล้ว
								สามารถตรวจสอบประวัติย้อนหลังได้ที่ด้านล่าง
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{activeConditions.map((condition) => (
							<Item
								key={condition.conditionId}
								variant="outline"
								render={
									<button
										type="button"
										onClick={() => openConditionDetail(condition.conditionId)}
									/>
								}
								className="min-h-11 w-full cursor-pointer flex-col items-stretch gap-2 text-left hover:bg-muted/40"
							>
								<div className="flex flex-wrap items-center gap-2">
									{condition.conditionStatus === "ACTIVE" ? (
										<NegativeBadge>
											<Activity aria-hidden="true" />
											<span>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</span>
										</NegativeBadge>
									) : condition.conditionStatus === "SUSPECTED" ? (
										<WarningBadge>
											<HelpCircle aria-hidden="true" />
											<span>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</span>
										</WarningBadge>
									) : condition.conditionStatus === "CONTROLLED" ? (
										<InfoBadge>
											<CheckCircle2 aria-hidden="true" />
											<span>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</span>
										</InfoBadge>
									) : (
										<SuccessBadge>
											<CheckCircle2 aria-hidden="true" />
											<span>
												{formatConditionStatusLabel(condition.conditionStatus)}
											</span>
										</SuccessBadge>
									)}

									{condition.severity === "SEVERE" ? (
										<NegativeBadge>
											<AlertCircle aria-hidden="true" />
											<span>
												ความรุนแรง:{" "}
												{formatConditionSeverityLabel(condition.severity)}
											</span>
										</NegativeBadge>
									) : condition.severity === "MODERATE" ? (
										<WarningBadge>
											<span>
												ความรุนแรง:{" "}
												{formatConditionSeverityLabel(condition.severity)}
											</span>
										</WarningBadge>
									) : (
										<GhostBadge>
											ความรุนแรง:{" "}
											{formatConditionSeverityLabel(condition.severity)}
										</GhostBadge>
									)}
								</div>

								<ItemContent className="gap-2">
									<ItemTitle className="line-clamp-none text-foreground">
										{condition.conditionName}
									</ItemTitle>
									<ItemDescription className="line-clamp-2 leading-relaxed">
										{condition.managementNotes}
									</ItemDescription>
								</ItemContent>

								<div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
									<span className="truncate">
										{condition.externalClinicName ??
											formatDataSourceLabel(condition.dataSource)}
										{condition.diagnosedDate ? (
											<>
												{" · วินิจฉัย "}
												<time
													dateTime={condition.diagnosedDate}
													className="tabular-nums"
												>
													{formatSafetyShortDate(condition.diagnosedDate)}
												</time>
											</>
										) : null}
									</span>
									<span className="flex shrink-0 items-center gap-2 font-medium text-primary">
										<span>รายละเอียด</span>
										<ChevronRight className="size-4" aria-hidden="true" />
									</span>
								</div>
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>

			{resolvedConditions.length > 0 ? (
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
								โรคที่รักษาหายหรือสิ้นสุดแล้ว (
								<span className="tabular-nums">
									{resolvedConditions.length}
								</span>{" "}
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
								{resolvedConditions.map((condition) => (
									<Item
										key={condition.conditionId}
										variant="muted"
										size="sm"
										render={
											<button
												type="button"
												onClick={() =>
													openConditionDetail(condition.conditionId)
												}
											/>
										}
										className="min-h-11 w-full cursor-pointer justify-between gap-4 text-left hover:bg-muted"
									>
										<ItemContent className="min-w-0 gap-2">
											<ItemTitle className="line-clamp-none flex-wrap gap-2 text-muted-foreground">
												<span>{condition.conditionName}</span>
												<GhostBadge>
													{formatConditionStatusLabel(
														condition.conditionStatus,
													)}
												</GhostBadge>
											</ItemTitle>
											<ItemDescription className="line-clamp-2 leading-relaxed">
												{condition.resolvedReason ?? condition.managementNotes}
											</ItemDescription>
										</ItemContent>
										<ChevronRight
											className="size-4 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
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
