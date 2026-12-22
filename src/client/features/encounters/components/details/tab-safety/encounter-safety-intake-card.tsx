import {
	ArrowRight,
	CheckCircle2,
	ChevronDown,
	ChevronUp,
	ClipboardCheck,
	Loader2,
	ShieldCheck,
} from "lucide-react";
import { useEncounterSafetyIntakeCard } from "#/client/features/encounters/hooks/use-encounter-safety-intake-card";
import { AppAlert } from "#/client/shared/components/app-alert";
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
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { formatSafetyShortDate } from "#/client/shared/helpers/clinical-safety-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterSafetyIntakeCard() {
	const {
		needsIntakeAttention,
		showInitialNotesWhenDone,
		setShowInitialNotesWhenDone,
		allergyAssessmentStatus,
		conditionAssessmentStatus,
		initialAllergyHistory,
		initialMedicalHistory,
		hasInitialAllergyText,
		hasInitialConditionText,
		safetyReviewedAt,
		safetyReviewedByName,
		canAddSafetyItem,
		canConfirmNoKnownAllergies,
		canConfirmNoKnownConditions,
		showVetAssistantNotice,
		isConfirmingSafety,
		pendingClearMode,
		promoteInitialAllergy,
		promoteInitialCondition,
		handleConfirmClear,
	} = useEncounterSafetyIntakeCard();

	if (!needsIntakeAttention) {
		return (
			<Collapsible
				open={showInitialNotesWhenDone}
				onOpenChange={setShowInitialNotesWhenDone}
			>
				<Item
					variant="muted"
					className="flex-row flex-wrap items-center justify-between gap-3 px-4 py-3"
				>
					<ItemContent className="flex-row flex-wrap items-center gap-2">
						<ShieldCheck
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span className="text-sm font-medium text-foreground">
							คัดกรองความปลอดภัยแรกรับครบถ้วนแล้ว
						</span>
						{allergyAssessmentStatus === "HAS_ALLERGIES" ? (
							<NegativeBadge>พบประวัติแพ้</NegativeBadge>
						) : (
							<SuccessBadge>ยืนยันไม่พบประวัติแพ้</SuccessBadge>
						)}
						{conditionAssessmentStatus === "HAS_CONDITIONS" ? (
							<InfoBadge>มีโรคประจำตัว</InfoBadge>
						) : (
							<SuccessBadge>ยืนยันไม่มีโรคประจำตัว</SuccessBadge>
						)}
						{safetyReviewedByName ? (
							<span className="text-xs text-muted-foreground tabular-nums">
								· ทบทวนโดย {safetyReviewedByName} (
								{formatSafetyShortDate(safetyReviewedAt)})
							</span>
						) : null}
					</ItemContent>
					{hasInitialAllergyText || hasInitialConditionText ? (
						<ItemActions>
							<CollapsibleTrigger
								render={
									<Button type="button" size="xs" variant="ghost">
										{showInitialNotesWhenDone ? (
											<ChevronUp data-icon="inline-start" aria-hidden="true" />
										) : (
											<ChevronDown
												data-icon="inline-start"
												aria-hidden="true"
											/>
										)}
										<span>ดูบันทึกแรกรับเดิม</span>
									</Button>
								}
							/>
						</ItemActions>
					) : null}
				</Item>
				{hasInitialAllergyText || hasInitialConditionText ? (
					<CollapsibleContent className="pt-2">
						<ItemGroup className="gap-2">
							{hasInitialAllergyText ? (
								<Item variant="outline" size="xs" className="gap-2 px-4 py-2">
									<ItemContent>
										<ItemDescription className="text-sm leading-relaxed text-foreground">
											<span className="font-medium">คำบอกเล่าแรกรับ (แพ้ยา):</span>{" "}
											{initialAllergyHistory}
										</ItemDescription>
									</ItemContent>
								</Item>
							) : null}
							{hasInitialConditionText ? (
								<Item variant="outline" size="xs" className="gap-2 px-4 py-2">
									<ItemContent>
										<ItemDescription className="text-sm leading-relaxed text-foreground">
											<span className="font-medium">
												คำบอกเล่าแรกรับ (โรคเดิม):
											</span>{" "}
											{initialMedicalHistory}
										</ItemDescription>
									</ItemContent>
								</Item>
							) : null}
						</ItemGroup>
					</CollapsibleContent>
				) : null}
			</Collapsible>
		);
	}

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<ClipboardCheck className="size-4 text-primary" aria-hidden="true" />
					<span>การคัดกรองประวัติแรกรับและสถานะความปลอดภัย</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					คัดแยกคำบอกเล่าแรกรับเข้าสู่ประวัติทางการแพทย์โดยคงข้อความตั้งต้นไว้ตรวจสอบ
					{safetyReviewedByName ? (
						<span className="tabular-nums">
							{" "}
							· ตรวจสอบล่าสุดโดย {safetyReviewedByName} (
							{formatSafetyShortDate(safetyReviewedAt)})
						</span>
					) : null}
				</AppCardDescription>
				{canConfirmNoKnownAllergies || canConfirmNoKnownConditions ? (
					<AppCardAction className="flex flex-wrap gap-2">
						{canConfirmNoKnownAllergies && canConfirmNoKnownConditions ? (
							<Button
								type="button"
								size="sm"
								disabled={isConfirmingSafety}
								onClick={() => void handleConfirmClear("BOTH")}
							>
								{pendingClearMode === "BOTH" ? (
									<Loader2
										className="animate-spin"
										data-icon="inline-start"
										aria-hidden="true"
									/>
								) : (
									<CheckCircle2 data-icon="inline-start" aria-hidden="true" />
								)}
								<span>ยืนยันไม่มีประวัติแพ้และโรคประจำตัว</span>
							</Button>
						) : (
							<>
								{canConfirmNoKnownAllergies ? (
									<Button
										type="button"
										size="sm"
										variant="outline"
										disabled={isConfirmingSafety}
										onClick={() => void handleConfirmClear("ALLERGY")}
									>
										{pendingClearMode === "ALLERGY" ? (
											<Loader2
												className="animate-spin"
												data-icon="inline-start"
												aria-hidden="true"
											/>
										) : (
											<CheckCircle2
												data-icon="inline-start"
												aria-hidden="true"
											/>
										)}
										<span>ยืนยันไม่มีประวัติแพ้</span>
									</Button>
								) : null}
								{canConfirmNoKnownConditions ? (
									<Button
										type="button"
										size="sm"
										variant="outline"
										disabled={isConfirmingSafety}
										onClick={() => void handleConfirmClear("CONDITION")}
									>
										{pendingClearMode === "CONDITION" ? (
											<Loader2
												className="animate-spin"
												data-icon="inline-start"
												aria-hidden="true"
											/>
										) : (
											<CheckCircle2
												data-icon="inline-start"
												aria-hidden="true"
											/>
										)}
										<span>ยืนยันไม่มีโรคประจำตัว</span>
									</Button>
								) : null}
							</>
						)}
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-sm font-medium text-muted-foreground">
						ประวัติการแพ้:
					</span>
					{allergyAssessmentStatus === "HAS_ALLERGIES" ? (
						<NegativeBadge>พบประวัติการแพ้</NegativeBadge>
					) : allergyAssessmentStatus === "NO_KNOWN_ALLERGIES" ? (
						<SuccessBadge>ยืนยันไม่พบประวัติแพ้</SuccessBadge>
					) : (
						<WarningBadge>รอการประเมิน</WarningBadge>
					)}

					<span className="text-sm font-medium text-muted-foreground">
						โรคประจำตัว:
					</span>
					{conditionAssessmentStatus === "HAS_CONDITIONS" ? (
						<InfoBadge>มีโรคประจำตัว</InfoBadge>
					) : conditionAssessmentStatus === "NO_KNOWN_CONDITIONS" ? (
						<SuccessBadge>ยืนยันไม่มีโรคประจำตัว</SuccessBadge>
					) : (
						<WarningBadge>รอการประเมิน</WarningBadge>
					)}
				</div>

				{showVetAssistantNotice ? (
					<AppAlert
						alertType="info"
						title="ขอบเขตสิทธิ์ผู้ช่วยสัตวแพทย์"
						description="ท่านสามารถเพิ่มรายการประวัติแพ้หรือโรคประจำตัวเบื้องต้นในสถานะรอยืนยันได้ ส่วนการยืนยันว่าปลอดประวัติแพ้หรือโรคประจำตัวต้องให้สัตวแพทย์เป็นผู้กดยืนยัน"
					/>
				) : null}

				{hasInitialAllergyText || hasInitialConditionText ? (
					<ItemGroup className="gap-3">
						{hasInitialAllergyText ? (
							<Item variant="muted" className="gap-4">
								<ItemContent className="gap-1">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">
											คำบอกเล่าแรกรับด้านการแพ้ยาหรืออาหาร
										</span>
										<GhostBadge>ข้อมูลตอนลงทะเบียน</GhostBadge>
									</ItemTitle>
									<ItemDescription className="line-clamp-none text-sm leading-relaxed text-foreground">
										{initialAllergyHistory}
									</ItemDescription>
								</ItemContent>
								{canAddSafetyItem ? (
									<ItemActions>
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={promoteInitialAllergy}
										>
											<span>นำไปสร้างประวัติแพ้</span>
											<ArrowRight data-icon="inline-end" aria-hidden="true" />
										</Button>
									</ItemActions>
								) : null}
							</Item>
						) : null}

						{hasInitialConditionText ? (
							<Item variant="muted" className="gap-4">
								<ItemContent className="gap-1">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">
											คำบอกเล่าแรกรับด้านโรคประจำตัวหรือการผ่าตัดเดิม
										</span>
										<GhostBadge>ข้อมูลตอนลงทะเบียน</GhostBadge>
									</ItemTitle>
									<ItemDescription className="line-clamp-none text-sm leading-relaxed text-foreground">
										{initialMedicalHistory}
									</ItemDescription>
								</ItemContent>
								{canAddSafetyItem ? (
									<ItemActions>
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={promoteInitialCondition}
										>
											<span>นำไปสร้างโรคประจำตัว</span>
											<ArrowRight data-icon="inline-end" aria-hidden="true" />
										</Button>
									</ItemActions>
								) : null}
							</Item>
						) : null}
					</ItemGroup>
				) : (
					<p className="text-sm leading-relaxed text-muted-foreground">
						ไม่มีบันทึกประวัติแพ้หรือโรคประจำตัวเพิ่มเติมจากขั้นตอนลงทะเบียนแรกรับ
					</p>
				)}
			</AppCardContent>
		</AppCard>
	);
}
