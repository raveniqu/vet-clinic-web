import {
	AlertCircle,
	ArrowUpRight,
	CheckCircle2,
	ChevronDown,
	ChevronRight,
	ClipboardList,
	HelpCircle,
	OctagonAlert,
	ShieldCheck,
	Stethoscope,
	TriangleAlert,
} from "lucide-react";
import {
	formatAllergySeverityLabel,
	formatAllergyTypeLabel,
	formatAllergyVerificationLabel,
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

export function PetAllergyListCard() {
	const {
		allergyAssessmentStatus,
		lastReviewedAt,
		lastReviewedByName,
		activeAllergies,
		archivedAllergies,
		hasCriticalAllergy,
		openAllergyDetail,
		onOpenMedicalRecord,
	} = usePetAllergyRecordsContext();

	return (
		<AppCard className="h-full">
			<AppCardHeader className="flex items-center">
				<AppCardTitle>
					<TriangleAlert className="size-4 text-primary" aria-hidden="true" />
					<span>ประวัติการแพ้</span>
				</AppCardTitle>
				<AppCardAction>
					{allergyAssessmentStatus === "UNASSESSED" ? (
						<WarningBadge>
							<ClipboardList aria-hidden="true" />
							<span>ยังไม่ประเมิน</span>
						</WarningBadge>
					) : allergyAssessmentStatus === "NO_KNOWN_ALLERGIES" ? (
						<SuccessBadge>
							<ShieldCheck aria-hidden="true" />
							<span>NKDA</span>
						</SuccessBadge>
					) : hasCriticalAllergy ? (
						<NegativeBadge className="tabular-nums">
							<OctagonAlert aria-hidden="true" />
							<span>{activeAllergies.length} รายการ</span>
						</NegativeBadge>
					) : activeAllergies.length > 0 ? (
						<WarningBadge className="tabular-nums">
							<AlertCircle aria-hidden="true" />
							<span>{activeAllergies.length} รายการ</span>
						</WarningBadge>
					) : (
						<GhostBadge>0 รายการ</GhostBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent>
				{allergyAssessmentStatus === "UNASSESSED" ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ClipboardList aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่ได้บันทึกการซักประวัติการแพ้</EmptyTitle>
							<EmptyDescription className="max-w-sm leading-relaxed">
								กรุณาสอบถามประวัติการแพ้ยา วัคซีน
								และอาหารจากเจ้าของสัตว์ก่อนสั่งจ่ายยาหรือทำหัตถการทุกครั้ง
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
				) : allergyAssessmentStatus === "NO_KNOWN_ALLERGIES" ? (
					<Empty className="py-10">
						<EmptyHeader>
							<EmptyMedia variant="icon" className="bg-success/10 text-success">
								<ShieldCheck aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยืนยันแล้ว: ไม่พบประวัติการแพ้ (NKDA)</EmptyTitle>
							<EmptyDescription className="max-w-sm leading-relaxed">
								ไม่พบประวัติการแพ้ยา วัคซีน อาหาร หรือสารเคมีจากการซักประวัติล่าสุด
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
				) : activeAllergies.length === 0 ? (
					<Empty className="py-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<ShieldCheck aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ไม่มีประวัติการแพ้ที่ยังต้องเฝ้าระวัง</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								ประวัติการแพ้ทั้งหมดได้รับการทบทวนและยุติสถานะแล้ว
								สามารถตรวจสอบรายการย้อนหลังได้ที่ด้านล่าง
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					<ItemGroup className="gap-4">
						{activeAllergies.map((allergy) => {
							const isSevere =
								allergy.severity === "LIFE_THREATENING" ||
								allergy.severity === "SEVERE";

							return (
								<Item
									key={allergy.allergyId}
									variant="outline"
									render={
										<button
											type="button"
											onClick={() => openAllergyDetail(allergy.allergyId)}
										/>
									}
									className="min-h-11 w-full cursor-pointer flex-col items-stretch gap-2 text-left hover:bg-muted/40"
								>
									<div className="flex flex-wrap items-center gap-2">
										{isSevere ? (
											<NegativeBadge>
												<OctagonAlert aria-hidden="true" />
												<span>
													{formatAllergySeverityLabel(allergy.severity)}
												</span>
											</NegativeBadge>
										) : allergy.severity === "MODERATE" ? (
											<WarningBadge>
												<AlertCircle aria-hidden="true" />
												<span>
													{formatAllergySeverityLabel(allergy.severity)}
												</span>
											</WarningBadge>
										) : allergy.severity === "MILD" ? (
											<InfoBadge>
												<span>
													{formatAllergySeverityLabel(allergy.severity)}
												</span>
											</InfoBadge>
										) : (
											<GhostBadge>
												{formatAllergySeverityLabel(allergy.severity)}
											</GhostBadge>
										)}

										<GhostBadge>
											{formatAllergyTypeLabel(allergy.allergyType)}
										</GhostBadge>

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
									</div>

									<ItemContent className="gap-2">
										<ItemTitle className="line-clamp-none text-foreground">
											{allergy.allergenName}
										</ItemTitle>
										<ItemDescription className="line-clamp-2 leading-relaxed">
											{allergy.reactionDescription}
										</ItemDescription>
									</ItemContent>

									<div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
										<span className="truncate">
											{formatDataSourceLabel(allergy.dataSource)}
											{allergy.identifiedDate ? (
												<>
													{" · พบเมื่อ "}
													<time
														dateTime={allergy.identifiedDate}
														className="tabular-nums"
													>
														{formatSafetyShortDate(allergy.identifiedDate)}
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
							);
						})}
					</ItemGroup>
				)}
			</AppCardContent>

			{archivedAllergies.length > 0 ? (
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
								ประวัติที่ตรวจแล้วไม่แพ้หรือยุติแล้ว (
								<span className="tabular-nums">{archivedAllergies.length}</span>{" "}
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
								{archivedAllergies.map((allergy) => (
									<Item
										key={allergy.allergyId}
										variant="muted"
										size="sm"
										render={
											<button
												type="button"
												onClick={() => openAllergyDetail(allergy.allergyId)}
											/>
										}
										className="min-h-11 w-full cursor-pointer justify-between gap-4 text-left hover:bg-muted"
									>
										<ItemContent className="min-w-0 gap-2">
											<ItemTitle className="line-clamp-none flex-wrap gap-2 text-muted-foreground">
												<span>{allergy.allergenName}</span>
												<GhostBadge>
													{formatAllergyVerificationLabel(
														allergy.verificationStatus,
													)}
												</GhostBadge>
											</ItemTitle>
											<ItemDescription className="line-clamp-2 leading-relaxed">
												{allergy.refutedOrResolvedReason ??
													allergy.reactionDescription}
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
