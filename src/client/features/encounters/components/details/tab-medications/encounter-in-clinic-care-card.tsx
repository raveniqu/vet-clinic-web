import {
	ArrowLeftRight,
	Package,
	Plus,
	Stethoscope,
	Syringe,
	Trash2,
} from "lucide-react";
import {
	formatPharmacyProductCategoryLabel,
	getInClinicMedStatusMeta,
} from "#/client/features/encounters/helpers/encounter-tab-medications.helper";
import {
	formatBahtAmount,
	formatPharmacyQuantity,
} from "#/client/features/encounters/helpers/encounter-tab-safety.helper";
import { useEncounterInClinicCareCard } from "#/client/features/encounters/hooks/use-encounter-in-clinic-care-card";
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
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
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

export function EncounterInClinicCareCard() {
	const {
		unifiedServiceCharges,
		inClinicMedications,
		canManageOrders,
		isTogglingBillable,
		pendingToggleMedicationId,
		openServiceSheet,
		openInClinicMedSheet,
		openRemoveChargeDialog,
		handleToggleInClinicBillable,
		goToVaccinesTab,
	} = useEncounterInClinicCareCard();

	const hasAnyRecords =
		unifiedServiceCharges.length > 0 || inClinicMedications.length > 0;

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle className="flex items-center gap-2">
					<Stethoscope className="size-4 text-primary" aria-hidden="true" />
					<span>ค่าบริการตรวจ หัตถการ และยาใช้ในห้องตรวจ</span>
				</AppCardTitle>
				<AppCardDescription className="text-sm leading-relaxed">
					รวบรวมค่าตรวจรักษา ค่าบริการฉีดวัคซีนจากสมุดวัคซีน
					และรายการยาหรือเวชภัณฑ์ที่ใช้จริงภายในห้องตรวจสำหรับส่งต่อหน้าคิดเงินและใบส่งตัว
				</AppCardDescription>
				{canManageOrders ? (
					<AppCardAction className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openServiceSheet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มบริการ / หัตถการ</span>
						</Button>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={openInClinicMedSheet}
						>
							<Syringe data-icon="inline-start" aria-hidden="true" />
							<span>บันทึกยา / เวชภัณฑ์ในห้อง</span>
						</Button>
					</AppCardAction>
				) : null}
			</AppCardHeader>

			<AppCardContent className="flex flex-col gap-6">
				{!hasAnyRecords ? (
					<Empty className="p-8">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<Stethoscope aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle>ยังไม่มีค่าบริการหรือยาใช้ในห้องตรวจ</EmptyTitle>
							<EmptyDescription className="leading-relaxed">
								{canManageOrders
									? "บันทึกค่าตรวจรักษา หัตถการ หรือยาและเวชภัณฑ์ที่ใช้ภายในห้องตรวจได้จากปุ่มด้านบน"
									: "ยังไม่มีรายการบริการหรือยาใช้ในห้องตรวจสำหรับเคสนี้"}
							</EmptyDescription>
						</EmptyHeader>
						{canManageOrders ? (
							<EmptyContent className="flex flex-wrap justify-center gap-2">
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={openServiceSheet}
								>
									<Plus data-icon="inline-start" aria-hidden="true" />
									<span>เพิ่มบริการ / หัตถการ</span>
								</Button>
								<Button
									type="button"
									size="sm"
									variant="outline"
									onClick={openInClinicMedSheet}
								>
									<Syringe data-icon="inline-start" aria-hidden="true" />
									<span>บันทึกยา / เวชภัณฑ์ในห้อง</span>
								</Button>
							</EmptyContent>
						) : null}
					</Empty>
				) : (
					<>
						<section
							aria-labelledby="tab3-clinic-services-heading"
							className="flex flex-col gap-3"
						>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h3
									id="tab3-clinic-services-heading"
									className="text-sm font-semibold text-foreground"
								>
									ส่วน ก · ค่าบริการตรวจและหัตถการ ({unifiedServiceCharges.length})
								</h3>
							</div>

							{unifiedServiceCharges.length === 0 ? (
								<Item variant="muted" className="p-4">
									<ItemContent>
										<ItemDescription className="text-sm leading-relaxed">
											ยังไม่มีรายการค่าบริการตรวจหรือหัตถการในห้องตรวจ
										</ItemDescription>
									</ItemContent>
								</Item>
							) : (
								<ItemGroup className="gap-2">
									{unifiedServiceCharges.map((row) => {
										const { charge, isFromVaccinationTab, sourceBadgeLabel } =
											row;
										return (
											<Item
												key={`${row.isFromVaccinationTab ? "vac" : "cli"}-${charge.serviceChargeId}`}
												variant="outline"
												className="gap-3 p-4"
											>
												<ItemContent className="gap-1">
													<div className="flex flex-wrap items-center gap-2">
														<ItemTitle className="text-sm font-medium">
															{charge.serviceNameSnapshot}
														</ItemTitle>
														{isFromVaccinationTab ? (
															<InfoBadge>{sourceBadgeLabel}</InfoBadge>
														) : (
															<GhostBadge>{sourceBadgeLabel}</GhostBadge>
														)}
														{charge.isBillable ? (
															<SuccessBadge>คิดเงินค่าบริการ</SuccessBadge>
														) : (
															<GhostBadge>ไม่คิดค่าใช้จ่าย</GhostBadge>
														)}
													</div>
													<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
														จำนวน {formatPharmacyQuantity(charge.quantity)} ครั้ง
														· ราคาต่อหน่วย{" "}
														{formatBahtAmount(charge.unitPriceSnapshot)} ·
														บันทึกโดย {charge.recordedByName}
														{charge.notes ? ` · หมายเหตุ: ${charge.notes}` : ""}
													</ItemDescription>
												</ItemContent>

												<ItemActions className="flex flex-wrap items-center gap-3">
													<span className="text-sm font-semibold text-foreground tabular-nums">
														{formatBahtAmount(charge.lineTotal)}
													</span>
													{isFromVaccinationTab ? (
														<Button
															type="button"
															size="xs"
															variant="ghost"
															onClick={goToVaccinesTab}
														>
															ดูที่แท็บวัคซีน
														</Button>
													) : canManageOrders ? (
														<Button
															type="button"
															size="icon-xs"
															variant="ghost"
															aria-label={`ลบรายการบริการ ${charge.serviceNameSnapshot}`}
															onClick={() =>
																openRemoveChargeDialog({
																	kind: "SERVICE_CHARGE",
																	charge,
																})
															}
														>
															<Trash2 aria-hidden="true" />
														</Button>
													) : null}
												</ItemActions>
											</Item>
										);
									})}
								</ItemGroup>
							)}
						</section>

						<Separator />

						<section
							aria-labelledby="tab3-in-clinic-meds-heading"
							className="flex flex-col gap-3"
						>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<h3
									id="tab3-in-clinic-meds-heading"
									className="text-sm font-semibold text-foreground"
								>
									ส่วน ข · ยาและเวชภัณฑ์ที่ใช้ในห้องตรวจ ({inClinicMedications.length})
								</h3>
							</div>

							{inClinicMedications.length === 0 ? (
								<Item variant="muted" className="p-4">
									<ItemContent className="gap-1">
										<ItemDescription className="text-sm leading-relaxed">
											ยังไม่มีรายการยาฉีด สารน้ำ หรือเวชภัณฑ์ที่ใช้ในห้องตรวจ
										</ItemDescription>
									</ItemContent>
								</Item>
							) : (
								<ItemGroup className="gap-2">
									{inClinicMedications.map((med) => {
										const statusMeta = getInClinicMedStatusMeta(med.syncStatus);
										const isThisRowToggling =
											isTogglingBillable &&
											pendingToggleMedicationId === med.inClinicMedicationId;
										return (
											<Item
												key={med.inClinicMedicationId}
												variant="outline"
												className="gap-3 p-4"
											>
												<ItemContent className="gap-1">
													<div className="flex flex-wrap items-center gap-2">
														<Package
															className="size-4 shrink-0 text-muted-foreground"
															aria-hidden="true"
														/>
														<ItemTitle className="text-sm font-medium">
															{med.productNameSnapshot}
														</ItemTitle>
														<GhostBadge>
															{formatPharmacyProductCategoryLabel(
																med.productCategory,
															)}
														</GhostBadge>
														{statusMeta.tone === "success" ? (
															<SuccessBadge>{statusMeta.label}</SuccessBadge>
														) : statusMeta.tone === "negative" ? (
															<NegativeBadge>{statusMeta.label}</NegativeBadge>
														) : (
															<WarningBadge>{statusMeta.label}</WarningBadge>
														)}
														{med.isBillable ? (
															<InfoBadge>คิดเงินตามใช้จริง</InfoBadge>
														) : (
															<GhostBadge>รวมในค่าหัตถการแล้ว</GhostBadge>
														)}
													</div>
													<ItemDescription className="line-clamp-none text-xs leading-relaxed tabular-nums">
														ใช้จริง {formatPharmacyQuantity(med.qtyUsed)}{" "}
														{med.unitNameSnapshot} · ราคาอ้างอิง{" "}
														{formatBahtAmount(med.unitPriceSnapshot)}/
														{med.unitNameSnapshot} · บันทึกโดย{" "}
														{med.recordedByName}
														{med.notes ? ` · ${med.notes}` : ""}
													</ItemDescription>
												</ItemContent>

												<ItemActions className="flex flex-wrap items-center gap-2">
													<span className="text-sm font-semibold text-foreground tabular-nums">
														{med.isBillable
															? formatBahtAmount(med.lineTotal)
															: "0 บาท"}
													</span>
													{canManageOrders ? (
														<>
															<Button
																type="button"
																size="xs"
																variant="outline"
																className={BUTTON_TRANSLUCENT_HOVER}
																disabled={isTogglingBillable}
																onClick={() =>
																	void handleToggleInClinicBillable(med)
																}
															>
																<ArrowLeftRight
																	data-icon="inline-start"
																	aria-hidden="true"
																/>
																<span>
																	{isThisRowToggling
																		? "กำลังปรับ..."
																		: med.isBillable
																			? "เปลี่ยนเป็นรวมในหัตถการ"
																			: "เปลี่ยนเป็นคิดเงินแยก"}
																</span>
															</Button>
															<Button
																type="button"
																size="icon-xs"
																variant="ghost"
																disabled={isTogglingBillable}
																aria-label={`ลบรายการ ${med.productNameSnapshot}`}
																onClick={() =>
																	openRemoveChargeDialog({
																		kind: "IN_CLINIC_MEDICATION",
																		medication: med,
																	})
																}
															>
																<Trash2 aria-hidden="true" />
															</Button>
														</>
													) : null}
												</ItemActions>
											</Item>
										);
									})}
								</ItemGroup>
							)}
						</section>
					</>
				)}
			</AppCardContent>
		</AppCard>
	);
}
