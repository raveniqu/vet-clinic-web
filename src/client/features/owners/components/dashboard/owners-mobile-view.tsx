import { cn } from "cn";
import {
	Building2,
	Check,
	Copy,
	Eye,
	Loader2,
	PawPrint,
	Phone,
	Plus,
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
	Item,
	ItemActions,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { OwnersMobileEmptyState } from "./owners-mobile-empty-state";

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
		loadMore,
		openAddPetForOwner,
		copyPhone,
		isPhoneCopied,
	} = useOwnersMobile();

	if (
		isEmptyDataset ||
		isSearchIdle ||
		isPending ||
		isError ||
		cards.length === 0
	) {
		return <OwnersMobileEmptyState />;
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
								{card.petCount > 0 ? (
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
