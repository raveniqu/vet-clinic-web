import { Calendar, Check, HandCoins, History, Loader2 } from "lucide-react";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import { AppCalendar } from "#/client/shared/components/app-calendar";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppFieldDescription,
	AppFieldLabel,
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
	AppTextarea,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import {
	AppPopoverContent,
	AppPopoverTrigger,
} from "#/client/shared/components/app-popover";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Checkbox } from "#/client/shared/shadcn/components/ui/checkbox";
import {
	Field,
	FieldContent,
	FieldLabel,
} from "#/client/shared/shadcn/components/ui/field";
import {
	InputGroupAddon,
	InputGroupText,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Popover } from "#/client/shared/shadcn/components/ui/popover";
import type { ServicePriceStatusDto } from "#/shared/schemas/core/core-enums.schema";
import { SERVICE_PRICE_REASON_MAX_LENGTH } from "#/shared/schemas/core/core-enums.schema";
import { formatThbCurrency } from "../helpers/clinic-services.helper";
import { formatPriceEffectiveRange } from "../helpers/clinic-services-price.helper";
import { useClinicServicesServicePricingTab } from "../hooks/use-clinic-services-service-pricing-tab";
import { SERVICE_PRICE_STATUS_LABELS } from "../models/clinic-services.model";

function renderPriceStatusBadge(status: ServicePriceStatusDto) {
	const label = SERVICE_PRICE_STATUS_LABELS[status];
	switch (status) {
		case "ACTIVE":
			return <SuccessBadge>{label}</SuccessBadge>;
		case "DRAFT":
			return <InfoBadge>{label}</InfoBadge>;
		case "EXPIRED":
			return <GhostBadge>{label}</GhostBadge>;
		case "CANCELLED":
			return <NegativeBadge>{label}</NegativeBadge>;
	}
}

export function ClinicServicesServicePricingTab() {
	const {
		formId,
		serviceStatus,
		activePrice,
		priceHistory,
		hasPriceHistory,
		isRevisionFormOpen,
		unitPrice,
		hasEffectiveEnd,
		isFromPopoverOpen,
		setIsFromPopoverOpen,
		isToPopoverOpen,
		setIsToPopoverOpen,
		selectedFromDateObj,
		formattedFromDateLabel,
		selectedToDateObj,
		formattedToDateLabel,
		priceReason,
		overlapPreview,
		errorMessage,
		updatingPriceId,
		isCreatePending,
		isStatusPending,
		handleUnitPriceChange,
		handleEffectiveFromSelect,
		handleHasEffectiveEndChange,
		handleEffectiveToSelect,
		handlePriceReasonChange,
		handleSubmitNewPrice,
		handleUpdatePriceStatus,
	} = useClinicServicesServicePricingTab();

	return (
		<div className="flex flex-col gap-6">
			{serviceStatus === "DRAFT" && (
				<AppAlert
					alertType={activePrice ? "info" : "warning"}
					title={
						activePrice
							? "บริการนี้ยังอยู่ในสถานะฉบับร่าง"
							: "บริการฉบับร่าง — ยังไม่มีราคาที่ใช้งานอยู่"
					}
					description={
						activePrice
							? 'กำหนดราคาใช้งานอยู่เรียบร้อยแล้ว สามารถกดปุ่ม "เปิดใช้งานบริการ" ที่แถบด้านล่างเพื่อเผยแพร่ใช้งานในระบบนัดหมายได้ทันที'
							: "กำหนดราคาและบันทึกใช้งาน (หรือเปิดใช้งานราคาฉบับร่างในประวัติ) ให้เรียบร้อยก่อน จึงจะเปิดใช้งานบริการได้"
					}
				/>
			)}

			{serviceStatus === "INACTIVE" && !activePrice && (
				<AppAlert
					alertType="warning"
					title="บริการปิดใช้งานชั่วคราว — ยังไม่มีราคาที่ใช้งานอยู่"
					description="กำหนดราคาใช้งานอยู่ (หรือเปิดใช้งานราคาในประวัติ) ให้เรียบร้อยก่อน จึงจะกลับมาเปิดใช้งานบริการได้"
				/>
			)}

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<HandCoins
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ราคาปัจจุบันที่ใช้งานอยู่</span>
					</AppCardTitle>
					<AppCardAction>
						{activePrice ? (
							renderPriceStatusBadge(activePrice.status)
						) : (
							<GhostBadge>ยังไม่กำหนดราคา</GhostBadge>
						)}
					</AppCardAction>
				</AppCardHeader>

				<AppCardContent>
					<span className="text-2xl font-semibold text-foreground tabular-nums">
						{activePrice
							? formatThbCurrency(activePrice.unitPrice)
							: "ยังไม่กำหนดราคา"}
					</span>
					{activePrice && (
						<p className="text-xs leading-relaxed text-muted-foreground">
							ช่วงที่มีผล: {formatPriceEffectiveRange(activePrice)}
							{activePrice.priceReason
								? ` · เหตุผล: ${activePrice.priceReason}`
								: ""}
						</p>
					)}
				</AppCardContent>
			</AppCard>

			{isRevisionFormOpen && (
				<form
					id={formId}
					onSubmit={handleSubmitNewPrice}
					className="flex flex-col gap-4"
				>
					<AppFieldSet className="gap-4">
						<AppFieldLegend className="flex items-center gap-2">
							<HandCoins className="size-4" aria-hidden="true" />
							<span>{hasPriceHistory ? "ปรับราคาใหม่" : "กำหนดราคาบริการ"}</span>
						</AppFieldLegend>

						<p className="text-xs leading-relaxed text-muted-foreground">
							{hasPriceHistory
								? "การปรับราคาจะเพิ่มรายการใหม่พร้อมช่วงวันที่มีผล โดยคงประวัติราคาเดิมไว้ครบถ้วน"
								: "กำหนดราคามาตรฐานเริ่มต้นและช่วงวันที่มีผลสำหรับบริการนี้"}
						</p>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="revision-unit-price">
								{hasPriceHistory
									? "ราคาใหม่ต่อหน่วย (บาท)"
									: "ราคามาตรฐานต่อหน่วย (บาท)"}
							</AppFieldLabel>
							<AppInputGroup>
								<InputGroupAddon align="inline-start">
									<InputGroupText>฿</InputGroupText>
								</InputGroupAddon>
								<AppInputGroupInput
									id="revision-unit-price"
									inputMode="decimal"
									value={unitPrice}
									onChange={handleUnitPriceChange}
									disabled={isCreatePending}
									placeholder="0.00"
								/>
								<InputGroupAddon align="inline-end">
									<InputGroupText>บาท</InputGroupText>
								</InputGroupAddon>
							</AppInputGroup>
						</Field>

						<Field className="gap-2">
							<AppFieldLabel htmlFor="revision-effective-from">
								วันที่เริ่มมีผล
							</AppFieldLabel>
							<Popover
								open={isFromPopoverOpen}
								onOpenChange={setIsFromPopoverOpen}
							>
								<AppPopoverTrigger
									render={
										<Button
											id="revision-effective-from"
											type="button"
											variant="ghost"
											disabled={isCreatePending}
											className="w-full justify-start gap-2 font-normal tabular-nums"
										/>
									}
								>
									<Calendar
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
									{formattedFromDateLabel ? (
										<span>{formattedFromDateLabel}</span>
									) : (
										<span className="text-muted-foreground">เลือกวันที่เริ่มมีผล</span>
									)}
								</AppPopoverTrigger>
								<AppPopoverContent className="w-auto p-2" align="start">
									<AppCalendar
										mode="single"
										selected={selectedFromDateObj}
										defaultMonth={selectedFromDateObj}
										onSelect={handleEffectiveFromSelect}
									/>
								</AppPopoverContent>
							</Popover>
						</Field>

						<Field orientation="horizontal">
							<Checkbox
								id="revision-has-effective-end"
								checked={hasEffectiveEnd}
								onCheckedChange={handleHasEffectiveEndChange}
								disabled={isCreatePending}
							/>
							<FieldContent className="gap-1">
								<FieldLabel
									htmlFor="revision-has-effective-end"
									className="cursor-pointer text-sm leading-snug font-medium"
								>
									กำหนดวันที่สิ้นสุดราคา
								</FieldLabel>
								<AppFieldDescription className="text-xs leading-relaxed">
									ใช้สำหรับราคาพิเศษหรือกำหนดช่วงเวลาที่แน่นอน
								</AppFieldDescription>
							</FieldContent>
						</Field>

						{hasEffectiveEnd && (
							<Field className="gap-2">
								<AppFieldLabel htmlFor="revision-effective-to">
									วันที่สิ้นสุดราคา
								</AppFieldLabel>
								<Popover
									open={isToPopoverOpen}
									onOpenChange={setIsToPopoverOpen}
								>
									<AppPopoverTrigger
										render={
											<Button
												id="revision-effective-to"
												type="button"
												variant="ghost"
												disabled={isCreatePending}
												className="w-full justify-start gap-2 font-normal tabular-nums"
											/>
										}
									>
										<Calendar
											className="size-4 text-muted-foreground"
											aria-hidden="true"
										/>
										{formattedToDateLabel ? (
											<span>{formattedToDateLabel}</span>
										) : (
											<span className="text-muted-foreground">
												เลือกวันที่สิ้นสุดราคา
											</span>
										)}
									</AppPopoverTrigger>
									<AppPopoverContent className="w-auto p-2" align="start">
										<AppCalendar
											mode="single"
											selected={selectedToDateObj}
											defaultMonth={selectedToDateObj ?? selectedFromDateObj}
											onSelect={handleEffectiveToSelect}
										/>
									</AppPopoverContent>
								</Popover>
							</Field>
						)}

						<Field className="gap-2">
							<AppFieldLabel htmlFor="revision-price-reason">
								{hasPriceHistory
									? "เหตุผลในการปรับราคา"
									: "หมายเหตุ / เหตุผลในการตั้งราคา"}
							</AppFieldLabel>
							<AppTextarea
								id="revision-price-reason"
								value={priceReason}
								onChange={handlePriceReasonChange}
								maxLength={SERVICE_PRICE_REASON_MAX_LENGTH}
								rows={2}
								disabled={isCreatePending}
								placeholder={
									hasPriceHistory
										? "เช่น ปรับราคาตามต้นทุนเวชภัณฑ์ปี 2569"
										: "เช่น ราคามาตรฐานคลินิก"
								}
							/>
						</Field>
					</AppFieldSet>

					{overlapPreview.kind === "auto-close" && (
						<AppAlert
							alertType="warning"
							title="จะปิดช่วงราคาเดิมอัตโนมัติเมื่อบันทึก"
							description={`ราคาเดิม (${formatThbCurrency(overlapPreview.replacedPrice.unitPrice)}) จะถูกปิดช่วงการใช้งานเดิมอัตโนมัติก่อนวันที่ราคาใหม่เริ่มมีผล`}
						/>
					)}

					{overlapPreview.kind === "conflict" && (
						<AppAlert
							alertType="negative"
							title="ช่วงวันที่ซ้อนทับกับราคาที่มีอยู่ล่วงหน้า"
							description={`ซ้อนทับกับราคา ${formatThbCurrency(overlapPreview.conflictingPrice.unitPrice)} (${formatPriceEffectiveRange(overlapPreview.conflictingPrice)}) กรุณาเลือกวันเริ่มมีผลหลังวันที่ดังกล่าว หรือบันทึกเป็นฉบับร่างไว้ก่อน`}
						/>
					)}

					{errorMessage && (
						<AppAlert
							alertType="negative"
							title="ไม่สามารถบันทึกราคาใหม่ได้"
							description={errorMessage}
						/>
					)}
				</form>
			)}

			{!isRevisionFormOpen && errorMessage && (
				<AppAlert
					alertType="negative"
					title="ไม่สามารถอัปเดตสถานะราคาได้"
					description={errorMessage}
				/>
			)}

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<History
							className="size-4 shrink-0 text-primary"
							aria-hidden="true"
						/>
						<span>ประวัติราคาทั้งหมด</span>
					</AppCardTitle>
					<AppCardAction>
						<GhostBadge className="tabular-nums">
							{priceHistory.length} รายการ
						</GhostBadge>
					</AppCardAction>
				</AppCardHeader>

				<AppCardContent>
					{priceHistory.length === 0 ? (
						<AppAlert
							alertType="info"
							title="ยังไม่มีประวัติราคา"
							description='ยังไม่มีประวัติการตั้งราคาสำหรับบริการนี้ กดปุ่ม "กำหนดราคา" ที่แถบด้านล่างเพื่อเริ่มต้น'
						/>
					) : (
						<ItemGroup className="gap-2">
							{priceHistory.map((row) => {
								const isRowUpdating =
									isStatusPending && updatingPriceId === row.servicePriceId;

								return (
									<Item
										key={row.servicePriceId}
										variant="muted"
										className="gap-3 px-4 py-3"
									>
										<ItemContent className="gap-1">
											<div className="flex flex-wrap items-center gap-2">
												<ItemTitle className="text-sm font-semibold tabular-nums">
													{formatThbCurrency(row.unitPrice)}
												</ItemTitle>
												{renderPriceStatusBadge(row.status)}
											</div>
											<ItemDescription className="text-xs leading-relaxed">
												{formatPriceEffectiveRange(row)}
											</ItemDescription>
											{row.priceReason && (
												<p className="text-xs leading-relaxed text-muted-foreground">
													เหตุผล: {row.priceReason}
												</p>
											)}
										</ItemContent>

										{(row.status === "DRAFT" || row.status === "ACTIVE") && (
											<ItemActions className="flex flex-wrap gap-2">
												{row.status === "DRAFT" && (
													<Button
														type="button"
														size="xs"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														disabled={isStatusPending}
														onClick={() =>
															void handleUpdatePriceStatus(
																row.servicePriceId,
																"ACTIVE",
															)
														}
													>
														{isRowUpdating ? (
															<Loader2
																className="animate-spin"
																data-icon="inline-start"
																aria-hidden="true"
															/>
														) : (
															<Check
																data-icon="inline-start"
																aria-hidden="true"
															/>
														)}
														<span>เปิดใช้งาน</span>
													</Button>
												)}

												{row.status === "ACTIVE" && (
													<Button
														type="button"
														size="xs"
														variant="ghost"
														className={BUTTON_TRANSLUCENT_HOVER}
														disabled={isStatusPending}
														onClick={() =>
															void handleUpdatePriceStatus(
																row.servicePriceId,
																"EXPIRED",
															)
														}
													>
														ปิดช่วงราคา
													</Button>
												)}

												<Button
													type="button"
													size="xs"
													variant="ghost"
													className={BUTTON_TRANSLUCENT_HOVER}
													disabled={isStatusPending}
													onClick={() =>
														void handleUpdatePriceStatus(
															row.servicePriceId,
															"CANCELLED",
														)
													}
												>
													ยกเลิก
												</Button>
											</ItemActions>
										)}
									</Item>
								);
							})}
						</ItemGroup>
					)}
				</AppCardContent>
			</AppCard>
		</div>
	);
}
