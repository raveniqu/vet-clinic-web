import {
	Check,
	ClipboardList,
	Home,
	Receipt,
	ShieldCheck,
	X,
} from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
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
	} = useOwnerDetails();

	return (
		<div className="flex flex-col gap-4 pt-4">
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
						<p className="text-sm leading-relaxed text-muted-foreground">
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
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">รหัสลูกค้า</ItemDescription>
								<ItemTitle className="font-mono leading-relaxed">
									{owner.ownerCode}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									ประเภทลูกค้า
								</ItemDescription>
								<ItemTitle className="leading-relaxed">
									{ownerTypeLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									คำนำหน้า / ประเภทองค์กร
								</ItemDescription>
								<ItemTitle className="leading-relaxed">{prefixLabel}</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									เลขประจำตัวผู้เสียภาษี
								</ItemDescription>
								<ItemTitle className="font-mono leading-relaxed">
									{formattedTaxId}
								</ItemTitle>
							</ItemContent>
						</Item>
						{owner.ownerType === "INDIVIDUAL" ? (
							<>
								<Item className="gap-2 p-0">
									<ItemContent className="gap-2">
										<ItemDescription className="text-sm">วันเกิด</ItemDescription>
										<ItemTitle className="leading-relaxed">
											{formattedDob}
										</ItemTitle>
									</ItemContent>
								</Item>
								<Item className="gap-2 p-0">
									<ItemContent className="gap-2">
										<ItemDescription className="text-sm">เพศ</ItemDescription>
										<ItemTitle className="leading-relaxed">
											{genderLabel}
										</ItemTitle>
									</ItemContent>
								</Item>
							</>
						) : null}
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									ช่องทางที่รู้จักคลินิก
								</ItemDescription>
								<ItemTitle className="leading-relaxed">
									{acquisitionChannelLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">LINE ID</ItemDescription>
								<ItemTitle className="leading-relaxed">
									{owner.lineId || "—"}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">อีเมล</ItemDescription>
								<ItemTitle className="leading-relaxed">
									{owner.email || "—"}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									วันที่ลงทะเบียน
								</ItemDescription>
								<ItemTitle className="leading-relaxed">
									{formattedCreatedAt}
								</ItemTitle>
							</ItemContent>
						</Item>
						<Item className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="text-sm">
									แก้ไขข้อมูลล่าสุด
								</ItemDescription>
								<ItemTitle className="leading-relaxed">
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
