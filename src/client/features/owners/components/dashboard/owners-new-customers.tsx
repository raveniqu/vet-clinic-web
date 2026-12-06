import { Link } from "@tanstack/react-router";
import {
	AlertCircle,
	Building2,
	ChevronRight,
	RotateCw,
	UserRoundCheck,
} from "lucide-react";
import { useOwnersNewCustomers } from "#/client/features/owners/hooks/use-owners-new-customers";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
} from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardFooter,
	AppCardFooterDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Avatar,
	AvatarFallback,
} from "#/client/shared/shadcn/components/ui/avatar";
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
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";

export function OwnersNewCustomers() {
	const {
		newOwnersCount,
		recentNewOwners,
		remainingCount,
		isPending,
		isError,
		handleRetry,
	} = useOwnersNewCustomers();

	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<UserRoundCheck className="size-4 text-primary" aria-hidden="true" />
					<span>ลูกค้าใหม่</span>
				</AppCardTitle>
				<AppCardDescription>ลงทะเบียนในช่วง 7 วันที่ผ่านมา</AppCardDescription>
				<AppCardAction>
					{isPending ? (
						<Skeleton className="h-5 w-16 rounded-full" />
					) : isError ? (
						<NegativeBadge>โหลดไม่สำเร็จ</NegativeBadge>
					) : newOwnersCount !== null && newOwnersCount > 0 ? (
						<SuccessBadge className="tabular-nums">
							{newOwnersCount} รายใหม่
						</SuccessBadge>
					) : (
						<GhostBadge>7 วันล่าสุด</GhostBadge>
					)}
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				{isPending ? (
					<div className="flex flex-col gap-4">
						<Skeleton className="h-9 w-20" />
						<Skeleton className="h-12 w-full rounded-xl" />
						<Skeleton className="h-12 w-full rounded-xl" />
					</div>
				) : isError ? (
					<Empty className="py-4">
						<EmptyHeader>
							<EmptyMedia variant="icon">
								<AlertCircle aria-hidden="true" />
							</EmptyMedia>
							<EmptyTitle className="text-base">
								ไม่สามารถโหลดข้อมูลลูกค้าใหม่ได้
							</EmptyTitle>
							<EmptyDescription className="text-sm leading-relaxed">
								เกิดข้อผิดพลาดระหว่างดึงข้อมูลช่วง 7 วันที่ผ่านมา
							</EmptyDescription>
						</EmptyHeader>
						<EmptyContent>
							<Button
								type="button"
								size="sm"
								variant="outline"
								onClick={handleRetry}
							>
								<RotateCw data-icon="inline-start" aria-hidden="true" />
								<span>ลองใหม่</span>
							</Button>
						</EmptyContent>
					</Empty>
				) : (
					<>
						<div className="flex items-baseline gap-2">
							<span className="text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-3xl">
								{newOwnersCount ?? 0}
							</span>
							<span className="text-sm text-muted-foreground">ราย</span>
						</div>

						{recentNewOwners.length === 0 ? (
							<Empty className="py-4">
								<EmptyHeader>
									<EmptyMedia variant="icon">
										<UserRoundCheck aria-hidden="true" />
									</EmptyMedia>
									<EmptyTitle className="text-base">
										ยังไม่มีลูกค้าใหม่ใน 7 วันนี้
									</EmptyTitle>
									<EmptyDescription className="text-sm leading-relaxed">
										เมื่อมีการลงทะเบียนเจ้าของสัตว์เลี้ยงใหม่ รายชื่อล่าสุดจะแสดงที่นี่
									</EmptyDescription>
								</EmptyHeader>
							</Empty>
						) : (
							<ItemGroup className="gap-2">
								{recentNewOwners.map((item) => (
									<Item
										key={item.ownerId}
										variant="muted"
										className="min-h-11 gap-2 rounded-xl px-4 py-2 transition-colors"
										render={
											<Link
												to="/owners/$ownerId"
												params={{ ownerId: String(item.ownerId) }}
											/>
										}
									>
										<Avatar className="size-8 shrink-0">
											<AvatarFallback className="text-sm font-medium">
												{item.isJuristic ? (
													<Building2
														className="size-4 text-muted-foreground"
														aria-hidden="true"
													/>
												) : (
													item.initials
												)}
											</AvatarFallback>
										</Avatar>
										<ItemContent className="min-w-0 gap-1">
											<ItemTitle className="block w-full truncate text-sm">
												{item.displayName}
											</ItemTitle>
											<ItemDescription className="truncate text-xs tabular-nums">
												{item.ownerCode} · {item.registeredDateLabel}
											</ItemDescription>
										</ItemContent>
										<ItemActions>
											<ChevronRight
												className="size-4 text-muted-foreground"
												aria-hidden="true"
											/>
										</ItemActions>
									</Item>
								))}
							</ItemGroup>
						)}
					</>
				)}
			</AppCardContent>
			{!isPending &&
			!isError &&
			newOwnersCount !== null &&
			newOwnersCount > 0 ? (
				<AppCardFooter>
					<AppCardFooterDescription className="tabular-nums">
						{remainingCount > 0
							? `และอีก ${remainingCount} รายในช่วง 7 วันที่ผ่านมา`
							: `แสดงครบทั้ง ${newOwnersCount} รายใน 7 วันที่ผ่านมา`}
					</AppCardFooterDescription>
				</AppCardFooter>
			) : null}
		</AppCard>
	);
}
