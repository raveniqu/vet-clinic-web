import {
	AlertTriangle,
	Ban,
	ExternalLink,
	Pill,
	Plus,
	XCircle,
} from "lucide-react";
import {
	getPrescriptionItemStatusMeta,
	getPrescriptionStatusMeta,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { formatEncounterStartedLabel } from "#/client/features/encounters/helpers/encounter-time.helper";
import { useEncounterPrescriptionsCard } from "#/client/features/encounters/hooks/use-encounter-prescriptions-card";
import type { PrescriptionStatusFilter } from "#/client/features/encounters/models/encounters-medications-forms.model";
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
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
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
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function EncounterPrescriptionsCard() {
	const {
		prescriptionsCount,
		filteredPrescriptions,
		prescriptionFilter,
		setPrescriptionFilter,
		filterOptions,
		highlightId,
		productById,
		safetyWarningsByItemId,
		canManageOrders,
		canNavigatePharmacyQueue,
		openPrescriptionSheet,
		openCancelPrescriptionDialog,
	} = useEncounterPrescriptionsCard();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<Pill className="size-4 text-primary" aria-hidden="true" />
					<span>ใบสั่งยากลับบ้าน</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					สัตวแพทย์เป็นผู้กำหนดรายการยา ขนาดยา และวิธีใช้สำหรับเจ้าของนำกลับบ้าน
					โดยส่งต่อให้ห้องยาตรวจสอบล็อตและจัดจ่ายตามจำนวนจริง
				</AppCardDescription>
				<AppCardAction className="flex flex-wrap items-center gap-2">
					{canNavigatePharmacyQueue ? (
						<AppButtonLink
							to="/dispensing"
							size="sm"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
						>
							<span>เปิดคิวห้องจ่ายยา</span>
							<ExternalLink data-icon="inline-end" aria-hidden="true" />
						</AppButtonLink>
					) : null}
					{canManageOrders ? (
						<Button type="button" size="sm" onClick={openPrescriptionSheet}>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>ออกใบสั่งยาใหม่</span>
						</Button>
					) : null}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-4">
				{prescriptionsCount > 0 ? (
					<div className="flex flex-wrap items-center justify-between gap-3">
						<ToggleGroup
							value={[prescriptionFilter]}
							onValueChange={(nextValues) => {
								const next = nextValues[0] as
									| PrescriptionStatusFilter
									| undefined;
								if (next) {
									setPrescriptionFilter(next);
								}
							}}
							variant="outline"
							className="flex-wrap justify-start"
						>
							{filterOptions.map((option) => (
								<AppToggleGroupItem key={option.value} value={option.value}>
									{option.label}
								</AppToggleGroupItem>
							))}
						</ToggleGroup>
					</div>
				) : null}

				{prescriptionsCount === 0 ? (
					<Empty className="p-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<Pill aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่มีใบสั่งยากลับบ้านในเคสนี้</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								{canManageOrders
									? "สามารถออกใบสั่งยาได้หลายรายการต่อหนึ่งฉบับ พร้อมคำแนะนำวิธีใช้และตรวจเช็กประวัติแพ้ยาอัตโนมัติ"
									: "ยังไม่มีใบสั่งยาสำหรับส่งต่อไปยังห้องจ่ายยา"}
							</EmptyDescription>
						</EmptyHeader>
						{canManageOrders ? (
							<EmptyContent>
								<Button type="button" size="sm" onClick={openPrescriptionSheet}>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>ออกใบสั่งยาใหม่</span>
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : filteredPrescriptions.length === 0 ? (
					<Empty className="p-6">
						<EmptyHeader>
							<EmptyTitle>ไม่พบใบสั่งยาในตัวกรองที่เลือก</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								ลองเปลี่ยนตัวกรองเป็นทั้งหมดเพื่อดูประวัติใบสั่งยาทั้งหมดของเคสนี้
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={() => setPrescriptionFilter("ALL")}
							>
								<span>แสดงใบสั่งยาทั้งหมด</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					<div className="flex flex-col gap-4">
						{filteredPrescriptions.map((rx) => {
							const statusMeta = getPrescriptionStatusMeta(
								rx.prescriptionStatus,
							);
							const isHighlighted = highlightId === rx.prescriptionId;
							const canCancelWholeRx =
								canManageOrders && rx.prescriptionStatus === "PENDING_DISPENSE";
							const activePendingItemCount = rx.items.filter(
								(line) => line.itemStatus === "PENDING",
							).length;

							return (
								<Item
									key={rx.prescriptionId}
									variant={isHighlighted ? "muted" : "outline"}
									className="flex-col items-stretch gap-4 p-4"
								>
									<div className="flex flex-wrap items-start justify-between gap-3">
										<div className="flex flex-col gap-1">
											<div className="flex flex-wrap items-center gap-2">
												<span className="text-sm font-semibold text-foreground tabular-nums">
													{rx.prescriptionNumber}
												</span>
												{statusMeta.tone === "success" ? (
													<SuccessBadge>{statusMeta.label}</SuccessBadge>
												) : statusMeta.tone === "warning" ? (
													<WarningBadge>{statusMeta.label}</WarningBadge>
												) : statusMeta.tone === "info" ? (
													<InfoBadge>{statusMeta.label}</InfoBadge>
												) : statusMeta.tone === "negative" ? (
													<NegativeBadge>{statusMeta.label}</NegativeBadge>
												) : (
													<GhostBadge>{statusMeta.label}</GhostBadge>
												)}
												{isHighlighted ? (
													<InfoBadge>รายการที่เปิดนำทางมา</InfoBadge>
												) : null}
											</div>
											<p className="text-xs leading-relaxed text-muted-foreground tabular-nums">
												สั่งโดย {rx.prescribedByName} · เวลา{" "}
												{formatEncounterStartedLabel(rx.prescribedAt)} ·{" "}
												{rx.items.length} รายการยา
											</p>
											{rx.notes ? (
												<p className="text-xs leading-relaxed text-foreground">
													คำแนะนำเพิ่มเติม: {rx.notes}
												</p>
											) : null}
											{rx.cancellationReason ? (
												<p className="text-xs leading-relaxed text-destructive">
													เหตุผลที่ยกเลิก: {rx.cancellationReason}
												</p>
											) : null}
										</div>

										<div className="flex flex-wrap items-center gap-2">
											{canCancelWholeRx ? (
												<Button
													type="button"
													size="xs"
													variant="outline"
													onClick={() =>
														openCancelPrescriptionDialog({
															kind: "PRESCRIPTION",
															prescription: rx,
														})
													}
												>
													<XCircle
														data-icon="inline-start"
														aria-hidden="true"
													/>
													<span>ยกเลิกทั้งใบสั่งยา</span>
												</Button>
											) : null}
										</div>
									</div>

									<Separator />

									<ItemGroup className="gap-2">
										{rx.items.map((item) => {
											const itemMeta = getPrescriptionItemStatusMeta(
												item.itemStatus,
											);
											const catalogProduct =
												productById.get(item.productId) ?? null;
											const warnings =
												safetyWarningsByItemId.get(item.prescriptionItemId) ??
												[];
											const canCancelItem =
												canManageOrders &&
												item.itemStatus === "PENDING" &&
												activePendingItemCount > 1;

											return (
												<Item
													key={item.prescriptionItemId}
													variant="muted"
													className="gap-3 p-3"
												>
													<ItemContent className="gap-2">
														<div className="flex flex-wrap items-center gap-2">
															<ItemTitle className="text-sm font-medium">
																{item.productNameSnapshot}
															</ItemTitle>
															{itemMeta.tone === "success" ? (
																<SuccessBadge>{itemMeta.label}</SuccessBadge>
															) : itemMeta.tone === "warning" ? (
																<WarningBadge>{itemMeta.label}</WarningBadge>
															) : itemMeta.tone === "info" ? (
																<InfoBadge>{itemMeta.label}</InfoBadge>
															) : itemMeta.tone === "negative" ? (
																<NegativeBadge>{itemMeta.label}</NegativeBadge>
															) : (
																<GhostBadge>{itemMeta.label}</GhostBadge>
															)}
															{catalogProduct ? (
																<GhostBadge className="tabular-nums">
																	พร้อมจ่ายในคลัง{" "}
																	{formatPharmacyQuantity(
																		catalogProduct.usableQtyOnHand,
																	)}{" "}
																	{catalogProduct.baseUnit}
																</GhostBadge>
															) : null}
														</div>

														<ItemDescription className="line-clamp-none text-sm leading-relaxed text-foreground">
															วิธีใช้: {item.dosageInstruction}
															{item.frequency
																? ` · ความถี่: ${item.frequency}`
																: ""}
															{item.durationDays
																? ` · ระยะเวลา ${item.durationDays} วัน`
																: ""}
														</ItemDescription>

														<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
															จำนวนที่สั่ง:{" "}
															<strong className="font-semibold text-foreground">
																{formatPharmacyQuantity(item.orderedQty)}{" "}
																{item.unitNameSnapshot}
															</strong>{" "}
															· ราคาต่อหน่วยอ้างอิง{" "}
															{formatBahtAmount(item.unitPriceSnapshot)}
															{item.notes ? ` · หมายเหตุ: ${item.notes}` : ""}
														</ItemDescription>

														{item.cancellationReason ? (
															<p className="text-xs leading-relaxed text-destructive">
																เหตุผลยกเลิกรายการ: {item.cancellationReason}
															</p>
														) : null}

														{warnings.length > 0 ? (
															<div className="flex flex-wrap gap-2">
																{warnings.map((warning) =>
																	warning.tone === "negative" ? (
																		<NegativeBadge key={warning.key}>
																			<AlertTriangle
																				data-icon="inline-start"
																				aria-hidden="true"
																			/>
																			<span>{warning.title}</span>
																		</NegativeBadge>
																	) : (
																		<WarningBadge key={warning.key}>
																			<AlertTriangle
																				data-icon="inline-start"
																				aria-hidden="true"
																			/>
																			<span>{warning.title}</span>
																		</WarningBadge>
																	),
																)}
															</div>
														) : null}
													</ItemContent>

													<ItemActions>
														{canCancelItem ? (
															<Button
																type="button"
																size="xs"
																variant="ghost"
																onClick={() =>
																	openCancelPrescriptionDialog({
																		kind: "PRESCRIPTION_ITEM",
																		prescription: rx,
																		item,
																	})
																}
															>
																<Ban
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																<span>ยกเลิกรายตัว</span>
															</Button>
														) : null}
													</ItemActions>
												</Item>
											);
										})}
									</ItemGroup>
								</Item>
							);
						})}
					</div>
				)}
			</AppCardContent>
		</AppCard>
	);
}
