import {
	Check,
	Copy,
	OctagonAlert,
	PawPrint,
	RefreshCw,
	ShieldAlert,
	Smile,
	TriangleAlert,
} from "lucide-react";
import { usePetGeneralInfoContext } from "#/client/features/pets/contexts/pet-general-info.context";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardFooter,
	AppCardFooterDetails,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { Item } from "#/client/shared/shadcn/components/ui/item";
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
		openStatusDialog,
	} = usePetGeneralInfoContext();

	const isPetCodeCopied = copiedField === "petCode";
	const isMicrochipCopied = copiedField === "microchipNumber";

	return (
		<AppCard>
			<AppCardHeader className="items-center">
				<AppCardTitle>
					<PawPrint
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span className="truncate">ข้อมูลประจำตัวและลักษณะทางกายภาพ</span>
				</AppCardTitle>
				<AppCardAction className="flex-wrap justify-end">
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
						variant="ghost"
						size="xs"
						onClick={openStatusDialog}
						className={BUTTON_TRANSLUCENT_CLASSNAME}
					>
						<RefreshCw data-icon="inline-start" aria-hidden="true" />
						<span>เปลี่ยนสถานะ</span>
					</Button>
				</AppCardAction>
			</AppCardHeader>

			<AppCardContent className="gap-6 pb-2!">
				<Item variant="muted" className="block p-4">
					<div className="flex flex-col gap-2">
						<div className="flex flex-wrap items-center justify-between gap-2">
							<span className="text-xs font-medium text-muted-foreground">
								นิสัยและข้อควรระวังในการจับบังคับ
							</span>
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
						<p className="text-sm leading-relaxed text-foreground">
							{temperamentGuidance}
						</p>
					</div>
				</Item>

				<dl className="grid grid-cols-1 items-start gap-x-6 gap-y-4 sm:grid-cols-2">
					<div className="flex min-w-0 flex-col gap-1">
						<dt className="text-xs text-muted-foreground">รหัสประจำตัวสัตว์เลี้ยง</dt>
						<dd className="flex items-center gap-1">
							<span className="font-mono text-sm font-semibold text-foreground tabular-nums">
								{pet.petCode}
							</span>
							<Tooltip>
								<TooltipTrigger
									render={
										<Button
											type="button"
											variant="ghost"
											size="icon-xs"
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
						</dd>
					</div>

					<div className="flex min-w-0 flex-col gap-1">
						<dt className="text-xs text-muted-foreground">
							หมายเลขไมโครชิป (ISO 11784/11785)
						</dt>
						<dd className="flex items-center gap-1">
							{formattedMicrochip && pet.microchipNumber ? (
								<>
									<span className="font-mono text-sm font-medium text-foreground tabular-nums">
										{formattedMicrochip}
									</span>
									<Tooltip>
										<TooltipTrigger
											render={
												<Button
													type="button"
													variant="ghost"
													size="icon-xs"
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
								</>
							) : (
								<span className="text-sm text-muted-foreground">
									ยังไม่ฝังไมโครชิป
								</span>
							)}
						</dd>
					</div>
				</dl>

				<Separator />

				<section className="flex flex-col gap-4">
					<h3 className="text-sm font-semibold text-muted-foreground">
						ข้อมูลชีวภาพและลักษณะเฉพาะตัว
					</h3>
					<dl className="grid grid-cols-1 items-start gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">ชนิดสัตว์</dt>
							<dd className="text-sm font-medium text-foreground">
								{pet.species.nameTh}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">สายพันธุ์</dt>
							<dd className="flex flex-wrap items-center gap-2 text-sm leading-relaxed font-medium text-foreground">
								<span>{pet.breed.breedName}</span>
								{pet.breed.isCustom ? <GhostBadge>กำหนดเอง</GhostBadge> : null}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">เพศ</dt>
							<dd className="text-sm font-medium text-foreground">
								{sexLabel}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">สถานะการทำหมัน</dt>
							<dd className="pt-1">
								{pet.reproductiveStatus === "NEUTERED" ? (
									<SuccessBadge>{reproductiveLabel}</SuccessBadge>
								) : pet.reproductiveStatus === "INTACT" ? (
									<NegativeBadge>{reproductiveLabel}</NegativeBadge>
								) : (
									<GhostBadge>{reproductiveLabel}</GhostBadge>
								)}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">วันเกิดและอายุ</dt>
							<dd className="flex flex-col gap-1 tabular-nums">
								{pet.dateOfBirth ? (
									<>
										<time
											dateTime={pet.dateOfBirth}
											className="text-sm font-medium text-foreground"
										>
											{formattedDobLabel}
										</time>
										<span className="text-xs text-muted-foreground">
											อายุ {ageLabel}
											{pet.birthDateIsEstimated ? " · โดยประมาณ" : ""}
										</span>
									</>
								) : (
									<span className="text-sm text-muted-foreground">
										ไม่ทราบวันเกิด
									</span>
								)}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1">
							<dt className="text-xs text-muted-foreground">
								น้ำหนักแรกรับ (ตอนลงทะเบียน)
							</dt>
							<dd className="text-sm font-medium text-foreground tabular-nums">
								{initialWeightLabel}
							</dd>
						</div>

						<div className="flex min-w-0 flex-col gap-1 sm:col-span-2 lg:col-span-3">
							<dt className="text-xs text-muted-foreground">สีขนและตำหนิเด่น</dt>
							<dd className="text-sm leading-relaxed font-medium text-foreground">
								{pet.color || "ไม่ได้ระบุสีขนและลักษณะเด่น"}
							</dd>
						</div>
					</dl>
				</section>
				<Separator />
			</AppCardContent>

			<AppCardFooter className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-0 pt-2! text-xs text-muted-foreground tabular-nums">
				<AppCardFooterDetails className="flex items-center gap-1">
					<span>ลงทะเบียนเมื่อ</span>
					<time
						dateTime={pet.createdAt}
						className="font-medium text-foreground"
					>
						{formattedCreatedAt}
					</time>
				</AppCardFooterDetails>
				<AppCardFooterDetails className="flex items-center gap-2">
					<span>แก้ไขล่าสุด</span>
					<time
						dateTime={pet.updatedAt}
						className="font-medium text-foreground"
					>
						{formattedUpdatedAt}
					</time>
				</AppCardFooterDetails>
			</AppCardFooter>
		</AppCard>
	);
}
