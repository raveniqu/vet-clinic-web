import { cn } from "cn";
import {
	AlertCircle,
	Building2,
	Check,
	Copy,
	Eye,
	Loader2,
	PawPrint,
	Phone,
	Plus,
	RotateCw,
	Search,
	UserRoundPlus,
	UsersRound,
} from "lucide-react";
import { useOwnersMobile } from "#/client/features/owners/hooks/use-owners-mobile";
import { WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	Avatar,
	AvatarFallback,
} from "#/client/shared/shadcn/components/ui/avatar";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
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
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function OwnersMobileView() {
	const {
		cards,
		totalItems,
		remainingCount,
		isSearchIdle,
		isEmptyDataset,
		isPending,
		isError,
		isFetching,
		hasNextPage,
		isFetchingNextPage,
		isPetCountsPending,
		isPetCountsError,
		isPetCountsTruncated,
		loadMore,
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreateOwner,
		openAddPetForOwner,
		copyPhone,
		isPhoneCopied,
	} = useOwnersMobile();

	if (isEmptyDataset) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersRound aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงรายแรกเข้าสู่ระบบคลินิก
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={openCreateOwner}>
							<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มเจ้าของใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isSearchIdle) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Search aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">ค้นหาเพื่อดูรายชื่อเจ้าของ</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							พิมพ์ชื่อ-นามสกุล, รหัสลูกค้า, เบอร์โทรศัพท์ หรือเลขประจำตัวผู้เสียภาษี
							ในช่องค้นหาด้านบน
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" onClick={focusSearchInput}>
							<Search data-icon="inline-start" aria-hidden="true" />
							<span>เริ่มพิมพ์ค้นหา</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isEmptyDataset) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersRound aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ยังไม่มีข้อมูลเจ้าของสัตว์เลี้ยงในระบบ
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เริ่มต้นด้วยการลงทะเบียนเจ้าของสัตว์เลี้ยงรายแรกเข้าสู่ระบบคลินิก
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={openCreateOwner}>
							<UserRoundPlus data-icon="inline-start" aria-hidden="true" />
							<span>เพิ่มเจ้าของใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isSearchIdle) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Search aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">ค้นหาเพื่อดูรายชื่อเจ้าของ</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							พิมพ์ชื่อ-นามสกุล, รหัสลูกค้า (OWN-...), เบอร์โทรศัพท์ หรือเลขประจำตัวผู้เสียภาษี
							13 หลัก ในช่องค้นหาด้านบน
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button type="button" size="sm" onClick={focusSearchInput}>
							<Search data-icon="inline-start" aria-hidden="true" />
							<span>เริ่มพิมพ์ค้นหา</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (isPending) {
		return (
			<div className="col-span-full flex flex-col gap-4">
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
				<Skeleton className="h-44 w-full rounded-2xl" />
			</div>
		);
	}

	if (isError) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<AlertCircle aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่สามารถค้นหาข้อมูลเจ้าของสัตว์เลี้ยงได้
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เกิดข้อผิดพลาดระหว่างเชื่อมต่อข้อมูล กรุณาลองใหม่อีกครั้ง
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={retrySearch}
						>
							<RotateCw data-icon="inline-start" aria-hidden="true" />
							<span>ลองใหม่</span>
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	if (cards.length === 0) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UsersRound aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงที่ตรงกับคำค้นหา
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							ลองตรวจสอบคำสะกด รหัสลูกค้า หรือเปลี่ยนไปค้นหาด้วยเบอร์โทรศัพท์แทน
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							onClick={clearSearch}
						>
							ล้างคำค้นหา
						</Button>
					</EmptyContent>
				</Empty>
			</Card>
		);
	}

	return (
		<div
			className={cn(
				"col-span-full flex flex-col gap-4",
				isFetching && !isFetchingNextPage && "opacity-75 transition-opacity",
			)}
		>
			<div className="flex items-center justify-between gap-2 px-2">
				<span className="text-xs font-medium text-muted-foreground tabular-nums">
					{totalItems > cards.length
						? `กำลังแสดง ${cards.length} จาก ${totalItems} รายการ`
						: `พบทั้งหมด ${totalItems} รายการ`}
				</span>
			</div>

			{cards.map((card) => {
				const phoneCopied = isPhoneCopied(card.ownerId);

				return (
					<Card key={card.ownerId} className="gap-4 py-4">
						<CardHeader className="px-4">
							<div className="flex items-start gap-4">
								<Avatar className="size-9 shrink-0">
									<AvatarFallback className="text-sm font-medium">
										{card.isJuristic ? (
											<Building2
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
										) : (
											card.initials
										)}
									</AvatarFallback>
								</Avatar>
								<div className="flex min-w-0 flex-1 flex-col gap-2">
									<CardTitle className="flex flex-wrap items-center gap-2 text-base leading-snug">
										<span>{card.displayName}</span>
										{card.isJuristic ? (
											<Badge variant="outline">นิติบุคคล</Badge>
										) : null}
										{card.isEmergencyIncomplete ? (
											<WarningBadge>รอเติมประวัติ (ฉุกเฉิน)</WarningBadge>
										) : null}
									</CardTitle>
									<CardDescription className="flex flex-wrap items-center gap-2">
										<Badge
											variant="outline"
											className="font-mono text-xs tabular-nums"
										>
											{card.ownerCode}
										</Badge>
										<Badge
											variant="outline"
											className="text-xs font-normal text-muted-foreground tabular-nums"
										>
											เลขผู้เสียภาษี: {card.formattedTaxId}
										</Badge>
									</CardDescription>
								</div>
							</div>
							<CardAction>
								<AppButtonLink
									to="/owners/$ownerId"
									params={{ ownerId: String(card.ownerId) }}
									size="xs"
									variant="link"
									className="shrink-0"
								>
									<Eye data-icon="inline-start" aria-hidden="true" />
									<span>ดูประวัติ</span>
								</AppButtonLink>
							</CardAction>
						</CardHeader>

						<CardContent className="flex flex-col gap-2 px-4">
							<Item className="gap-4 px-4 py-2" variant="muted">
								<ItemContent className="gap-1">
									<ItemTitle className="flex flex-wrap items-center gap-2">
										<span className="flex items-center gap-2 font-mono text-sm tabular-nums">
											<Phone
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
											<span>{card.formattedPhone}</span>
										</span>
										<span className="text-xs font-normal text-muted-foreground">
											· {card.acquisitionChannelLabel}
										</span>
									</ItemTitle>
									<ItemDescription className="text-sm leading-relaxed">
										{card.fullAddressLabel}
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										aria-label={`คัดลอกเบอร์โทรศัพท์ของ ${card.displayName}`}
										onClick={() =>
											void copyPhone(card.ownerId, card.raw.phoneNumber)
										}
									>
										{phoneCopied ? (
											<Check className="text-primary" aria-hidden="true" />
										) : (
											<Copy aria-hidden="true" />
										)}
									</Button>
								</ItemActions>
							</Item>

							<div className="flex items-center justify-between gap-2 px-2 py-1">
								<span className="flex items-center gap-2 text-xs text-muted-foreground">
									<PawPrint className="size-4 shrink-0" aria-hidden="true" />
									<span>สัตว์เลี้ยง</span>
								</span>
								{isPetCountsPending ? (
									<Skeleton className="h-6 w-20 rounded-md" />
								) : isPetCountsError ? (
									<AppButtonLink
										to="/pets"
										search={{ ownerId: card.ownerId }}
										size="xs"
										variant="ghost"
										className={BUTTON_TRANSLUCENT_HOVER}
									>
										<PawPrint data-icon="inline-start" aria-hidden="true" />
										<span>ดูสัตว์เลี้ยง</span>
									</AppButtonLink>
								) : card.petCount > 0 ? (
									<AppButtonLink
										to="/pets"
										search={{ ownerId: card.ownerId }}
										size="xs"
										variant="ghost"
										className={cn("tabular-nums", BUTTON_TRANSLUCENT_HOVER)}
									>
										<PawPrint data-icon="inline-start" aria-hidden="true" />
										<span>{card.petCount.toLocaleString("th-TH")} ตัว</span>
									</AppButtonLink>
								) : (
									<Button
										type="button"
										size="xs"
										variant="ghost"
										className={BUTTON_TRANSLUCENT_HOVER}
										title={
											isPetCountsTruncated
												? "นับจากสัตว์เลี้ยง 100 ตัวล่าสุด (รอฟิลด์สรุปจำนวนจากระบบหลังบ้าน)"
												: undefined
										}
										onClick={() => openAddPetForOwner(card)}
									>
										<Plus data-icon="inline-start" aria-hidden="true" />
										<span>เพิ่มสัตว์เลี้ยง</span>
									</Button>
								)}
							</div>
						</CardContent>
					</Card>
				);
			})}

			{hasNextPage ? (
				<Button
					type="button"
					size="sm"
					variant="outline"
					className="w-full"
					onClick={loadMore}
					disabled={isFetchingNextPage}
				>
					{isFetchingNextPage ? (
						<>
							<Loader2
								data-icon="inline-start"
								className="animate-spin"
								aria-hidden="true"
							/>
							<span>กำลังโหลดเพิ่มเติม...</span>
						</>
					) : (
						<span className="tabular-nums">
							โหลดเพิ่มเติม (เหลืออีก {remainingCount} รายการ)
						</span>
					)}
				</Button>
			) : (
				<p className="text-center text-xs text-muted-foreground tabular-nums">
					แสดงครบทั้ง {totalItems} รายการแล้ว
				</p>
			)}
		</div>
	);
}
