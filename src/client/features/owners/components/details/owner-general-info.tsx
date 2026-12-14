import {
	Check,
	ClipboardList,
	Copy,
	Home,
	Receipt,
	ShieldCheck,
	X,
} from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	InfoBadge,
	SuccessBadge,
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
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";

export function OwnerGeneralInfo() {
	const {
		owner,
		ownerTypeLabel,
		prefixLabel,
		genderLabel,
		acquisitionChannelLabel,
		formattedTaxId,
		formattedDob,
		formattedCreatedAt,
		formattedUpdatedAt,
		residentialFullAddress,
		billingFullAddress,
		isResidentialDefault,
		isBillingDefault,
		pdpaSummary,
		canCopyTaxId,
		isEmergencyIncomplete,
		isOwnerCodeCopied,
		isTaxIdCopied,
		handleCopyOwnerCode,
		handleCopyTaxId,
		handleEditOwner,
	} = useOwnerDetails();

	return (
		<div className="flex flex-col gap-4">
			{isEmergencyIncomplete ? (
				<AppAlert
					alertType="warning"
					title="ข้อมูลเจ้าของยังไม่ครบถ้วน (ลงทะเบียนฉุกเฉิน)"
					description="เจ้าของรายนี้ลงทะเบียนผ่านช่องทางฉุกเฉินและยังไม่มีเลขประจำตัวประชาชน ที่อยู่ หรือความยินยอม PDPA โปรดเติมข้อมูลให้ครบหลังพ้นภาวะวิกฤต"
					actions={
						<Button
							type="button"
							size="xs"
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							onClick={handleEditOwner}
						>
							เติมข้อมูลให้ครบ
						</Button>
					}
				/>
			) : null}
			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<AppCard>
					<AppCardHeader>
						<AppCardTitle>
							<Home className="size-4 text-primary" aria-hidden="true" />
							<span>ที่อยู่ปัจจุบัน</span>
						</AppCardTitle>
						{isResidentialDefault ? (
							<AppCardAction>
								<InfoBadge>ที่อยู่หลัก</InfoBadge>
							</AppCardAction>
						) : null}
					</AppCardHeader>
					<AppCardContent>
						<p className="text-sm leading-relaxed text-foreground">
							{residentialFullAddress}
						</p>
					</AppCardContent>
				</AppCard>

				<AppCard>
					<AppCardHeader>
						<AppCardTitle>
							<Receipt className="size-4 text-primary" aria-hidden="true" />
							<span>ที่อยู่สำหรับออกใบเสร็จ</span>
						</AppCardTitle>
						{isBillingDefault ? (
							<AppCardAction>
								<InfoBadge>ที่อยู่หลัก</InfoBadge>
							</AppCardAction>
						) : null}
					</AppCardHeader>
					<AppCardContent>
						<p
							className={
								billingFullAddress
									? "text-sm leading-relaxed text-foreground"
									: "text-sm leading-relaxed text-muted-foreground"
							}
						>
							{billingFullAddress ?? "ไม่ได้ระบุแยก (ใช้ที่อยู่ปัจจุบัน)"}
						</p>
					</AppCardContent>
				</AppCard>
			</div>

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<ClipboardList className="size-4 text-primary" aria-hidden="true" />
						<span>ข้อมูลเจ้าของสัตว์เลี้ยง</span>
					</AppCardTitle>
				</AppCardHeader>
				<AppCardContent>
					<ItemGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">รหัสลูกค้า</ItemDescription>
								<ItemTitle className="flex items-center gap-1 font-mono text-sm leading-relaxed font-medium text-foreground tabular-nums">
									<span>{owner.ownerCode}</span>
									<Button
										type="button"
										size="icon-xs"
										variant="ghost"
										aria-label="คัดลอกรหัสลูกค้า"
										onClick={() => void handleCopyOwnerCode()}
									>
										{isOwnerCodeCopied ? (
											<Check className="text-primary" aria-hidden="true" />
										) : (
											<Copy aria-hidden="true" />
										)}
									</Button>
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									ประเภทลูกค้า
								</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
									{ownerTypeLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									คำนำหน้า / ประเภทองค์กร
								</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
									{prefixLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									เลขประจำตัวผู้เสียภาษี
								</ItemDescription>
								<ItemTitle
									className={
										owner.taxId
											? "flex items-center gap-1 font-mono text-sm leading-relaxed font-medium text-foreground tabular-nums"
											: "flex items-center gap-1 text-sm leading-relaxed font-medium text-muted-foreground"
									}
								>
									<span>{formattedTaxId}</span>
									{canCopyTaxId ? (
										<Button
											type="button"
											size="icon-xs"
											variant="ghost"
											aria-label="คัดลอกเลขประจำตัวผู้เสียภาษี"
											onClick={() => void handleCopyTaxId()}
										>
											{isTaxIdCopied ? (
												<Check className="text-primary" aria-hidden="true" />
											) : (
												<Copy aria-hidden="true" />
											)}
										</Button>
									) : null}
								</ItemTitle>
							</ItemContent>
						</Item>
						{owner.ownerType === "INDIVIDUAL" ? (
							<>
								<Item className="gap-2 p-0">
									<ItemContent className="gap-1">
										<ItemDescription className="text-xs">วันเกิด</ItemDescription>
										<ItemTitle className="text-sm leading-relaxed font-medium text-foreground tabular-nums">
											{formattedDob}
										</ItemTitle>
									</ItemContent>
								</Item>
								<Item className="gap-2 p-0">
									<ItemContent className="gap-1">
										<ItemDescription className="text-xs">เพศ</ItemDescription>
										<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
											{genderLabel}
										</ItemTitle>
									</ItemContent>
								</Item>
							</>
						) : null}
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									ช่องทางที่รู้จักคลินิก
								</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
									{acquisitionChannelLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">LINE ID</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
									{owner.lineId || "—"}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">อีเมล</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground">
									{owner.email || "—"}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									วันที่ลงทะเบียน
								</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground tabular-nums">
									{formattedCreatedAt}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-1">
								<ItemDescription className="text-xs">
									แก้ไขข้อมูลล่าสุด
								</ItemDescription>
								<ItemTitle className="text-sm leading-relaxed font-medium text-foreground tabular-nums">
									{formattedUpdatedAt}
								</ItemTitle>
							</ItemContent>
						</Item>
					</ItemGroup>
				</AppCardContent>
			</AppCard>

			<AppCard>
				<AppCardHeader>
					<AppCardTitle>
						<ShieldCheck className="size-4 text-primary" aria-hidden="true" />
						<span>สถานะความยินยอม PDPA</span>
					</AppCardTitle>
					<AppCardAction>
						{pdpaSummary.isFullConsent ? (
							<SuccessBadge>{pdpaSummary.badgeLabel}</SuccessBadge>
						) : (
							<WarningBadge>{pdpaSummary.badgeLabel}</WarningBadge>
						)}
					</AppCardAction>
				</AppCardHeader>
				<AppCardContent>
					<ItemGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{pdpaSummary.items.map((item) => (
							<Item
								key={item.key}
								variant="outline"
								className="gap-4 px-4 py-2"
							>
								<ItemContent className="flex flex-row items-center justify-between gap-2">
									<ItemDescription className="text-sm leading-relaxed text-foreground">
										{item.label}
									</ItemDescription>
									<span className="flex shrink-0 items-center gap-2 text-sm font-medium">
										{item.granted ? (
											<>
												<Check
													className="size-4 text-primary"
													aria-hidden="true"
												/>
												<span>ยินยอม</span>
											</>
										) : (
											<>
												<X
													className="size-4 text-muted-foreground"
													aria-hidden="true"
												/>
												<span className="text-muted-foreground">ไม่ยินยอม</span>
											</>
										)}
									</span>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				</AppCardContent>
			</AppCard>
		</div>
	);
}
