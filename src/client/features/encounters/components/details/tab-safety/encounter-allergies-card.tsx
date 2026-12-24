import {
	CheckCircle2,
	HelpCircle,
	Plus,
	ShieldAlert,
	ShieldCheck,
	XCircle,
} from "lucide-react";
import { useEncounterAllergiesCard } from "#/client/features/encounters/hooks/use-encounter-allergies-card";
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
import { AppCollapsibleArchivedFooter } from "#/client/shared/components/app-collapsible-archived-footer";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	formatAllergySeverityLabel,
	formatAllergyTypeLabel,
	formatAllergyVerificationLabel,
	formatDataSourceLabel,
	formatSafetyShortDate,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function EncounterAllergiesCard() {
	const {
		allergyAssessmentStatus,
		activeAllergies,
		archivedFooterItems,
		canAddAllergy,
		canVerifyOrResolveSafetyItem,
		isVetAssistantMode,
		openAllergySheet,
		openAllergyStatusDialog,
	} = useEncounterAllergiesCard();

	return (
		<AppCard className="h-full">
			<AppCardHeader>
				<AppCardTitle className="flex flex-wrap items-center gap-2">
					<ShieldAlert
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>ประวัติการแพ้ยา อาหาร และวัคซีน</span>
					{allergyAssessmentStatus === "HAS_ALLERGIES" ? (
						<NegativeBadge className="tabular-nums">
							พบ {activeAllergies.length} รายการที่เฝ้าระวัง
						</NegativeBadge>
					) : allergyAssessmentStatus === "NO_KNOWN_ALLERGIES" ? (
						<SuccessBadge>ยืนยันไม่พบประวัติแพ้</SuccessBadge>
					) : (
						<WarningBadge>ยังไม่ประเมินประวัติแพ้</WarningBadge>
					)}
				</AppCardTitle>

				{isVetAssistantMode && canAddAllergy ? (
					<AppCardDescription className="flex flex-wrap items-center gap-2 text-sm leading-relaxed">
						<span className="text-xs text-muted-foreground">
							ผู้ช่วยฯ เพิ่มได้เฉพาะสถานะรอยืนยัน
						</span>
					</AppCardDescription>
				) : null}
				{canAddAllergy ? (
					<AppCardAction>
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openAllergySheet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มประวัติแพ้</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-1 flex-col gap-3">
				{activeAllergies.length === 0 ? (
					<div className="flex items-center gap-3 rounded-xl bg-muted p-3 text-sm leading-relaxed text-muted-foreground">
						<ShieldCheck
							className="size-5 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ยังไม่มีรายการแพ้ยา อาหาร หรือวัคซีนที่ต้องเฝ้าระวังในขณะนี้</span>
					</div>
				) : (
					<ItemGroup className="gap-3">
						{activeAllergies.map((allergy) => (
							<Item key={allergy.allergyId} variant="muted" className="gap-3">
								<ItemContent className="min-w-0 gap-2">
									<ItemTitle className="flex-wrap gap-2 p-px">
										<span className="text-base">{allergy.allergenName}</span>
										{allergy.severity === "LIFE_THREATENING" ||
										allergy.severity === "SEVERE" ? (
											<NegativeBadge>
												{formatAllergySeverityLabel(allergy.severity)}
											</NegativeBadge>
										) : allergy.severity === "MODERATE" ? (
											<WarningBadge>
												{formatAllergySeverityLabel(allergy.severity)}
											</WarningBadge>
										) : (
											<InfoBadge>
												{formatAllergySeverityLabel(allergy.severity)}
											</InfoBadge>
										)}
										{allergy.verificationStatus === "CONFIRMED" ? (
											<SuccessBadge>
												<CheckCircle2 aria-hidden="true" />
												<span>
													{formatAllergyVerificationLabel(
														allergy.verificationStatus,
													)}
												</span>
											</SuccessBadge>
										) : (
											<WarningBadge>
												<HelpCircle aria-hidden="true" />
												<span>
													{formatAllergyVerificationLabel(
														allergy.verificationStatus,
													)}
												</span>
											</WarningBadge>
										)}
										<GhostBadge>
											{formatAllergyTypeLabel(allergy.allergyType)}
										</GhostBadge>
										<GhostBadge>
											{formatDataSourceLabel(allergy.dataSource)}
										</GhostBadge>
									</ItemTitle>

									<ItemDescription className="line-clamp-none text-sm leading-relaxed">
										{allergy.reactionDescription}
									</ItemDescription>

									{allergy.relatedProductName || allergy.notes ? (
										<p className="text-xs leading-relaxed text-muted-foreground">
											{allergy.relatedProductName
												? `ผลิตภัณฑ์ที่เกี่ยวข้อง: ${allergy.relatedProductName}`
												: null}
											{allergy.relatedProductName && allergy.notes
												? " · "
												: null}
											{allergy.notes ? allergy.notes : null}
										</p>
									) : null}

									<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
										<span>
											บันทึกโดย {allergy.recordedByName}
											{allergy.identifiedDate
												? ` · พบเมื่อ ${formatSafetyShortDate(allergy.identifiedDate)}`
												: ""}
											{allergy.encounterCode
												? ` · ${allergy.encounterCode}`
												: ""}
										</span>
										{canVerifyOrResolveSafetyItem ? (
											<div className="flex flex-wrap gap-2">
												{allergy.verificationStatus === "SUSPECTED" ? (
													<Button
														type="button"
														size="xs"
														variant="outline"
														onClick={() =>
															openAllergyStatusDialog({
																allergy,
																nextStatus: "CONFIRMED",
															})
														}
													>
														<CheckCircle2
															data-icon="inline-start"
															aria-hidden="true"
														/>
														<span>ยืนยันว่าแพ้จริง</span>
													</Button>
												) : null}
												<Button
													type="button"
													size="xs"
													variant="outline"
													onClick={() =>
														openAllergyStatusDialog({
															allergy,
															nextStatus: "REFUTED",
														})
													}
												>
													<XCircle
														data-icon="inline-start"
														aria-hidden="true"
													/>
													<span>ปรับสถานะ / ยุติ</span>
												</Button>
											</div>
										) : null}
									</div>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				)}
			</AppCardContent>

			<AppCollapsibleArchivedFooter
				triggerPrefix="แสดงประวัติที่ยุติหรือตรวจแล้วไม่แพ้"
				items={archivedFooterItems}
			/>
		</AppCard>
	);
}
