import {
	Building2,
	Check,
	ChevronRight,
	Copy,
	Mail,
	MapPin,
	MessageCircle,
	PhoneCall,
	ShieldCheck,
	UserRound,
	X,
} from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import {
	GhostBadge,
	InfoBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardFooter,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/client/shared/shadcn/components/ui/tooltip";

export function PetOwnerSummaryCard() {
	const {
		pet,
		ownerDisplayName,
		ownerTypeLabel,
		formattedOwnerPhone,
		ownerFullAddress,
		copiedField,
		copyField,
	} = usePetGeneralInfoContext();

	const { owner } = pet;
	const isJuristic = owner.ownerType === "JURISTIC";
	const isOwnerCodeCopied = copiedField === "ownerCode";
	const isPhoneCopied = copiedField === "ownerPhone";
	const isLineCopied = copiedField === "ownerLineId";

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					{isJuristic ? (
						<Building2 className="size-4 text-primary" aria-hidden="true" />
					) : (
						<UserRound className="size-4 text-primary" aria-hidden="true" />
					)}
					<span>เจ้าของสัตว์เลี้ยงหลัก</span>
				</AppCardTitle>
				<AppCardAction>
					{isJuristic ? (
						<InfoBadge>{ownerTypeLabel}</InfoBadge>
					) : (
						<GhostBadge>{ownerTypeLabel}</GhostBadge>
					)}
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-6">
				<div className="flex flex-col gap-2">
					<p className="text-base leading-snug font-semibold text-foreground">
						{ownerDisplayName}
					</p>
					<div className="flex items-center gap-2">
						<span className="font-mono text-sm text-muted-foreground tabular-nums">
							{owner.ownerCode}
						</span>
						<Tooltip>
							<TooltipTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="icon-sm"
										aria-label="คัดลอกรหัสลูกค้า"
										onClick={() =>
											copyField("ownerCode", owner.ownerCode, "รหัสลูกค้า")
										}
									/>
								}
							>
								{isOwnerCodeCopied ? (
									<Check className="text-primary" aria-hidden="true" />
								) : (
									<Copy aria-hidden="true" />
								)}
							</TooltipTrigger>
							<TooltipContent>คัดลอกรหัสลูกค้า</TooltipContent>
						</Tooltip>
					</div>
				</div>

				<Separator />

				<section className="flex flex-col gap-4">
					<h3 className="text-sm font-semibold text-muted-foreground">
						ช่องทางติดต่อเร่งด่วน
					</h3>

					<ItemGroup className="gap-4">
						<Item size="xs" className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="flex items-center gap-2">
									<PhoneCall className="size-4" aria-hidden="true" />
									<span>เบอร์โทรศัพท์หลัก</span>
								</ItemDescription>
								<div className="flex items-center justify-between gap-2">
									<a
										href={`tel:${owner.phoneNumber}`}
										className="font-mono text-sm font-semibold text-primary tabular-nums underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
									>
										{formattedOwnerPhone}
									</a>
									<Tooltip>
										<TooltipTrigger
											render={
												<Button
													type="button"
													variant="ghost"
													size="icon-sm"
													aria-label="คัดลอกเบอร์โทรศัพท์เจ้าของ"
													onClick={() =>
														copyField(
															"ownerPhone",
															owner.phoneNumber,
															"เบอร์โทรศัพท์",
														)
													}
												/>
											}
										>
											{isPhoneCopied ? (
												<Check className="text-primary" aria-hidden="true" />
											) : (
												<Copy aria-hidden="true" />
											)}
										</TooltipTrigger>
										<TooltipContent>คัดลอกเบอร์โทรศัพท์</TooltipContent>
									</Tooltip>
								</div>
							</ItemContent>
						</Item>

						<Item size="xs" className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="flex items-center gap-2">
									<MessageCircle className="size-4" aria-hidden="true" />
									<span>LINE ID</span>
								</ItemDescription>
								{owner.lineId ? (
									<div className="flex items-center justify-between gap-2">
										<ItemTitle className="font-mono">{owner.lineId}</ItemTitle>
										<Tooltip>
											<TooltipTrigger
												render={
													<Button
														type="button"
														variant="ghost"
														size="icon-sm"
														aria-label="คัดลอก LINE ID"
														onClick={() =>
															copyField(
																"ownerLineId",
																owner.lineId ?? "",
																"LINE ID",
															)
														}
													/>
												}
											>
												{isLineCopied ? (
													<Check className="text-primary" aria-hidden="true" />
												) : (
													<Copy aria-hidden="true" />
												)}
											</TooltipTrigger>
											<TooltipContent>คัดลอก LINE ID</TooltipContent>
										</Tooltip>
									</div>
								) : (
									<span className="text-sm text-muted-foreground">—</span>
								)}
							</ItemContent>
						</Item>

						<Item size="xs" className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="flex items-center gap-2">
									<Mail className="size-4" aria-hidden="true" />
									<span>อีเมล</span>
								</ItemDescription>
								<ItemTitle className="line-clamp-none break-all">
									{owner.email || "—"}
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="gap-2 p-0">
							<ItemContent className="gap-2">
								<ItemDescription className="flex items-center gap-2">
									<MapPin className="size-4" aria-hidden="true" />
									<span>ที่อยู่หลัก</span>
								</ItemDescription>
								<p className="text-sm leading-relaxed text-foreground">
									{ownerFullAddress ?? (
										<span className="text-muted-foreground">ไม่ได้ระบุที่อยู่หลัก</span>
									)}
								</p>
							</ItemContent>
						</Item>
					</ItemGroup>
				</section>

				<Separator />

				<section className="flex flex-col gap-4">
					<div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
						<ShieldCheck className="size-4 text-primary" aria-hidden="true" />
						<span>สิทธิ์ PDPA สำหรับการดูแลสัตว์</span>
					</div>

					<ItemGroup className="gap-2">
						<Item variant="outline" size="xs" className="gap-2 px-4 py-2">
							<ItemContent className="flex flex-row items-center justify-between gap-2">
								<ItemDescription className="text-foreground">
									แจ้งเตือนนัดหมายและวัคซีน
								</ItemDescription>
								{owner.consents.appointment ? (
									<SuccessBadge>
										<Check aria-hidden="true" />
										<span>ยินยอม</span>
									</SuccessBadge>
								) : (
									<GhostBadge>
										<X aria-hidden="true" />
										<span>ไม่ยินยอม</span>
									</GhostBadge>
								)}
							</ItemContent>
						</Item>

						<Item variant="outline" size="xs" className="gap-2 px-4 py-2">
							<ItemContent className="flex flex-row items-center justify-between gap-2">
								<ItemDescription className="text-foreground">
									ถ่ายภาพและสื่อประชาสัมพันธ์
								</ItemDescription>
								{owner.consents.media ? (
									<SuccessBadge>
										<Check aria-hidden="true" />
										<span>ยินยอม</span>
									</SuccessBadge>
								) : (
									<GhostBadge>
										<X aria-hidden="true" />
										<span>ไม่ยินยอม</span>
									</GhostBadge>
								)}
							</ItemContent>
						</Item>
					</ItemGroup>
				</section>
			</AppCardContent>

			<AppCardFooter className="flex-col items-stretch gap-2">
				<AppButtonLink
					to="/owners/$ownerId"
					params={{ ownerId: String(owner.ownerId) }}
					variant="outline"
					className="min-h-11 w-full justify-between sm:min-h-9"
				>
					<span>ดูโปรไฟล์เจ้าของเต็ม</span>
					<ChevronRight data-icon="inline-end" aria-hidden="true" />
				</AppButtonLink>
				<p className="text-center text-sm leading-relaxed text-muted-foreground">
					ต้องการเปลี่ยนเจ้าของหลัก ให้กดปุ่ม &ldquo;แก้ไขข้อมูล&rdquo; ด้านบน
				</p>
			</AppCardFooter>
		</AppCard>
	);
}
