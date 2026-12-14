import { Check, ClipboardList, Copy } from "lucide-react";
import { useOwnerDetails } from "#/client/features/owners/hooks/use-owner-details";
import { AppAlert } from "#/client/shared/components/app-alert";
import {
	AppCard,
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
import { OwnerAddressesCards } from "./owner-addresses-cards";
import { OwnerPdpaCard } from "./owner-pdpa-card";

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

			<OwnerAddressesCards />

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

			<OwnerPdpaCard />
		</div>
	);
}
