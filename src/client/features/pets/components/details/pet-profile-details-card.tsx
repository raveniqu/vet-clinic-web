import {
	Check,
	ClockFading,
	Copy,
	OctagonAlert,
	PawPrint,
	RefreshCw,
	ShieldAlert,
	Smile,
	TriangleAlert,
	ZoomIn,
} from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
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
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/client/shared/shadcn/components/ui/avatar";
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

export function PetProfileDetailsCard() {
	const {
		pet,
		statusLabel,
		temperamentLabel,
		temperamentGuidance,
		sexLabel,
		reproductiveLabel,
		ageLabel,
		formattedDobLabel,
		formattedMicrochip,
		initialWeightLabel,
		formattedCreatedAt,
		formattedUpdatedAt,
		copiedField,
		copyField,
		onChangePetStatus,
		onPreviewPhoto,
	} = usePetGeneralInfoContext();

	const isPetCodeCopied = copiedField === "petCode";
	const isMicrochipCopied = copiedField === "microchipNumber";

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<PawPrint className="size-4 text-primary" aria-hidden="true" />
					<span>ข้อมูลประจำตัวและลักษณะทางกายภาพ</span>
				</AppCardTitle>
				<AppCardAction>
					{pet.status === "ACTIVE" ? (
						<SuccessBadge>{statusLabel}</SuccessBadge>
					) : pet.status === "LOST" || pet.status === "DECEASED" ? (
						<NegativeBadge>{statusLabel}</NegativeBadge>
					) : pet.status === "TRANSFERRED" ? (
						<WarningBadge>{statusLabel}</WarningBadge>
					) : (
						<GhostBadge>{statusLabel}</GhostBadge>
					)}
					<Button
						type="button"
						variant="outline"
						size="xs"
						onClick={onChangePetStatus}
					>
						<RefreshCw data-icon="inline-start" aria-hidden="true" />
						<span>เปลี่ยนสถานะ</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-6">
				<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
					<div className="relative w-fit shrink-0">
						{pet.photoUrl ? (
							<button
								type="button"
								onClick={onPreviewPhoto}
								aria-label={`ดูรูปภาพขนาดใหญ่ของ ${pet.petName}`}
								className="group relative block cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
							>
								<Avatar className="size-20 sm:size-24">
									<AvatarImage
										src={pet.photoUrl}
										alt={`ภาพถ่ายของ ${pet.petName}`}
									/>
									<AvatarFallback>
										<AppSpeciesIcon
											code={pet.species.code}
											className="size-8 stroke-1"
										/>
									</AvatarFallback>
								</Avatar>
								<span className="sr-only">กดเพื่อดูภาพขยาย</span>
								<ZoomIn
									aria-hidden="true"
									className="pointer-events-none absolute right-1 bottom-1 size-5 rounded-full bg-background/90 p-1 text-foreground opacity-0 shadow-xs transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
								/>
							</button>
						) : (
							<Avatar className="size-20 sm:size-24">
								<AvatarFallback>
									<AppSpeciesIcon
										code={pet.species.code}
										className="size-8 stroke-1"
									/>
								</AvatarFallback>
							</Avatar>
						)}
					</div>

					<div className="flex min-w-0 flex-1 flex-col gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<div className="flex flex-col gap-0.5">
								<span className="text-xs text-muted-foreground">
									รหัสประจำตัวสัตว์เลี้ยง
								</span>
								<div className="flex items-center gap-1.5">
									<span className="font-mono text-sm font-semibold text-foreground tabular-nums">
										{pet.petCode}
									</span>
									<Tooltip>
										<TooltipTrigger
											render={
												<Button
													type="button"
													variant="ghost"
													size="icon-sm"
													aria-label="คัดลอกรหัสสัตว์เลี้ยง"
													onClick={() =>
														copyField("petCode", pet.petCode, "รหัสสัตว์เลี้ยง")
													}
												/>
											}
										>
											{isPetCodeCopied ? (
												<Check className="text-primary" aria-hidden="true" />
											) : (
												<Copy aria-hidden="true" />
											)}
										</TooltipTrigger>
										<TooltipContent>คัดลอกรหัสสัตว์เลี้ยง</TooltipContent>
									</Tooltip>
								</div>
							</div>
						</div>

						<div className="flex flex-col gap-1">
							<span className="text-xs text-muted-foreground">
								นิสัยและข้อควรระวังในการจับบังคับ
							</span>
							<div className="flex flex-wrap items-center gap-2">
								{pet.temperament === "DOCILE" ? (
									<SuccessBadge>
										<Smile aria-hidden="true" />
										<span>{temperamentLabel}</span>
									</SuccessBadge>
								) : pet.temperament === "NERVOUS" ? (
									<WarningBadge>
										<TriangleAlert aria-hidden="true" />
										<span>{temperamentLabel}</span>
									</WarningBadge>
								) : pet.temperament === "AGGRESSIVE" ? (
									<NegativeBadge>
										<ShieldAlert aria-hidden="true" />
										<span>{temperamentLabel}</span>
									</NegativeBadge>
								) : (
									<NegativeBadge>
										<OctagonAlert aria-hidden="true" />
										<span>{temperamentLabel}</span>
									</NegativeBadge>
								)}
							</div>
							<p className="text-xs leading-relaxed text-muted-foreground">
								{temperamentGuidance}
							</p>
						</div>
					</div>
				</div>

				<Separator />

				<section className="flex flex-col gap-3">
					<h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						ข้อมูลชีวภาพและลักษณะเฉพาะตัว
					</h3>
					<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">ชนิดสัตว์</ItemDescription>
								<ItemTitle className="line-clamp-none">
									{pet.species.nameTh}
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">สายพันธุ์</ItemDescription>
								<ItemTitle className="line-clamp-none flex flex-wrap items-center gap-1.5">
									<span>{pet.breed.breedName}</span>
									{pet.breed.isCustom ? (
										<GhostBadge>กำหนดเอง</GhostBadge>
									) : null}
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">เพศ</ItemDescription>
								<ItemTitle>{sexLabel}</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">
									สถานะการทำหมัน
								</ItemDescription>
								<ItemTitle>
									{pet.reproductiveStatus === "NEUTERED" ? (
										<SuccessBadge>{reproductiveLabel}</SuccessBadge>
									) : pet.reproductiveStatus === "INTACT" ? (
										<NegativeBadge>{reproductiveLabel}</NegativeBadge>
									) : (
										<GhostBadge>{reproductiveLabel}</GhostBadge>
									)}
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0 sm:col-span-2">
							<ItemContent>
								<ItemDescription className="text-xs">
									วันเกิดและอายุ
								</ItemDescription>
								<ItemTitle className="line-clamp-none flex flex-wrap items-center gap-2 tabular-nums">
									{pet.dateOfBirth ? (
										<time dateTime={pet.dateOfBirth}>{formattedDobLabel}</time>
									) : (
										<span className="text-muted-foreground">ไม่ทราบวันเกิด</span>
									)}
									{pet.dateOfBirth ? (
										<InfoBadge className="tabular-nums">{ageLabel}</InfoBadge>
									) : null}
									{pet.birthDateIsEstimated ? (
										<GhostBadge>
											<ClockFading aria-hidden="true" />
											<span>โดยประมาณ</span>
										</GhostBadge>
									) : null}
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0 sm:col-span-2 lg:col-span-3">
							<ItemContent>
								<ItemDescription className="text-xs">
									สีขนและตำหนิเด่น
								</ItemDescription>
								<p className="text-sm leading-relaxed font-medium text-foreground">
									{pet.color || "ไม่ได้ระบุสีขนและลักษณะเด่น"}
								</p>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0 sm:col-span-2">
							<ItemContent>
								<ItemDescription className="text-xs">
									หมายเลขไมโครชิป (ISO 11784/11785)
								</ItemDescription>
								{formattedMicrochip && pet.microchipNumber ? (
									<div className="flex items-center gap-1.5">
										<span className="font-mono text-sm font-medium text-foreground tabular-nums">
											{formattedMicrochip}
										</span>
										<Tooltip>
											<TooltipTrigger
												render={
													<Button
														type="button"
														variant="ghost"
														size="icon-sm"
														aria-label="คัดลอกหมายเลขไมโครชิป"
														onClick={() =>
															copyField(
																"microchipNumber",
																pet.microchipNumber ?? "",
																"หมายเลขไมโครชิป",
															)
														}
													/>
												}
											>
												{isMicrochipCopied ? (
													<Check className="text-primary" aria-hidden="true" />
												) : (
													<Copy aria-hidden="true" />
												)}
											</TooltipTrigger>
											<TooltipContent>
												คัดลอกเลข 15 หลัก ({pet.microchipNumber})
											</TooltipContent>
										</Tooltip>
									</div>
								) : (
									<span className="text-sm text-muted-foreground">
										ยังไม่ฝังไมโครชิป
									</span>
								)}
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">
									น้ำหนักแรกรับ (ตอนลงทะเบียน)
								</ItemDescription>
								<ItemTitle className="tabular-nums">
									{initialWeightLabel}
								</ItemTitle>
							</ItemContent>
						</Item>
					</ItemGroup>
				</section>

				<Separator />

				<section className="flex flex-col gap-3">
					<h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
						ข้อมูลการลงทะเบียนในระบบ
					</h3>
					<ItemGroup className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">
									วันที่ลงทะเบียน
								</ItemDescription>
								<ItemTitle className="tabular-nums">
									<time dateTime={pet.createdAt}>{formattedCreatedAt}</time>
								</ItemTitle>
							</ItemContent>
						</Item>

						<Item size="xs" className="p-0">
							<ItemContent>
								<ItemDescription className="text-xs">
									แก้ไขข้อมูลล่าสุด
								</ItemDescription>
								<ItemTitle className="tabular-nums">
									<time dateTime={pet.updatedAt}>{formattedUpdatedAt}</time>
								</ItemTitle>
							</ItemContent>
						</Item>
					</ItemGroup>
				</section>
			</AppCardContent>
		</AppCard>
	);
}
