import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import {
	AlertCircle,
	Check,
	ChevronRight,
	Clock,
	Copy,
	Loader2,
	MoreHorizontal,
	PawPrint,
	PencilLine,
	Phone,
	Plus,
	RotateCw,
	Search,
	Trash2,
} from "lucide-react";
import { usePetsMobile } from "#/client/features/pets/hooks/use-pets-mobile";
import {
	getPetReproductiveBadgeVariant,
	getPetStatusBadgeVariant,
} from "#/client/features/pets/models/pets-table.model";
import {
	GhostBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppButtonLink } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "#/client/shared/shadcn/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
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

const BADGE_COMPONENT_MAP = {
	success: SuccessBadge,
	negative: NegativeBadge,
	warning: WarningBadge,
	ghost: GhostBadge,
} as const;

export function PetsCardView() {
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
		retrySearch,
		clearSearch,
		focusSearchInput,
		openCreatePet,
		openEditPet,
		requestDeletePet,
		copyPhone,
		isPhoneCopied,
	} = usePetsMobile();

	if (isEmptyDataset) {
		return (
			<Card className="col-span-full py-6">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<PawPrint aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ยังไม่มีข้อมูลสัตว์เลี้ยงในระบบ
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							เริ่มต้นด้วยการลงทะเบียนสัตว์เลี้ยงตัวแรกเข้าสู่ระบบคลินิก
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							className="min-h-11"
							onClick={openCreatePet}
						>
							<Plus data-icon="inline-start" aria-hidden="true" />
							<span>ลงทะเบียนสัตว์ใหม่</span>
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
						<EmptyTitle className="text-base">ค้นหาเพื่อดูรายชื่อสัตว์เลี้ยง</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							พิมพ์ชื่อสัตว์เลี้ยง หรือรหัสสัตว์เลี้ยง (PET-...) ในช่องค้นหาด้านบน
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							className="min-h-11"
							onClick={focusSearchInput}
						>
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
				<Skeleton className="h-48 w-full rounded-2xl" />
				<Skeleton className="h-48 w-full rounded-2xl" />
				<Skeleton className="h-48 w-full rounded-2xl" />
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
							ไม่สามารถค้นหาข้อมูลสัตว์เลี้ยงได้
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
							className="min-h-11"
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
							<PawPrint aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							ไม่พบข้อมูลสัตว์เลี้ยงที่ตรงกับคำค้นหา
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							ลองตรวจสอบคำสะกดของชื่อสัตว์เลี้ยง หรือรหัส PET- ในระบบอีกครั้ง
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button
							type="button"
							size="sm"
							variant="outline"
							className="min-h-11"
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
				const StatusBadge =
					BADGE_COMPONENT_MAP[getPetStatusBadgeVariant(card.raw.status)];
				const ReproductiveBadge =
					BADGE_COMPONENT_MAP[
						getPetReproductiveBadgeVariant(card.raw.reproductiveStatus)
					];
				const phoneCopied = isPhoneCopied(card.petId);

				return (
					<Card key={card.petId} className="gap-4 py-4">
						<CardHeader className="px-4">
							<div className="flex min-w-0 items-start gap-3">
								<div
									className={cn(
										"flex size-11 shrink-0 items-center justify-center rounded-xl",
										card.speciesToneClass,
									)}
								>
									<AppSpeciesIcon
										code={card.speciesCode}
										className="size-6 stroke-1"
										aria-hidden="true"
									/>
								</div>
								<div className="flex min-w-0 flex-1 flex-col gap-2">
									<CardTitle className="flex flex-wrap items-center gap-2 text-base leading-snug">
										<Link
											to="/pets/$petId"
											params={{ petId: String(card.petId) }}
											className="truncate font-semibold text-primary underline-offset-4 hover:underline"
										>
											{card.petName}
										</Link>
										<StatusBadge>{card.statusLabel}</StatusBadge>
									</CardTitle>
									<CardDescription className="flex flex-wrap items-center gap-2">
										<Badge
											variant="outline"
											className="font-mono text-xs tabular-nums"
										>
											{card.petCode}
										</Badge>
										<ReproductiveBadge>
											{card.reproductiveLabel}
										</ReproductiveBadge>
									</CardDescription>
								</div>
							</div>
							<CardAction>
								<DropdownMenu>
									<DropdownMenuTrigger
										render={
											<Button
												type="button"
												size="icon-sm"
												variant="ghost"
												aria-label={`คำสั่งเพิ่มเติมสำหรับ ${card.petName}`}
											/>
										}
									>
										<MoreHorizontal aria-hidden="true" />
									</DropdownMenuTrigger>
									<AppDropdownMenuContent align="end">
										<DropdownMenuGroup>
											<DropdownMenuItem
												className="gap-2"
												onClick={() => openEditPet(card.petId)}
											>
												<PencilLine aria-hidden="true" />
												<span>แก้ไขข้อมูล</span>
											</DropdownMenuItem>
										</DropdownMenuGroup>
										<DropdownMenuSeparator />
										<DropdownMenuGroup>
											<DropdownMenuItem
												variant="destructive"
												className="gap-2"
												onClick={() => requestDeletePet(card)}
											>
												<Trash2 aria-hidden="true" />
												<span>ลบข้อมูล</span>
											</DropdownMenuItem>
										</DropdownMenuGroup>
									</AppDropdownMenuContent>
								</DropdownMenu>
							</CardAction>
						</CardHeader>

						<CardContent className="flex flex-col gap-3 px-4">
							<Item variant="muted" className="block p-3">
								<dl className="grid grid-cols-2 gap-x-4 gap-y-3">
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">ชนิดสัตว์</dt>
										<dd className="text-sm font-medium text-foreground">
											{card.speciesLabel}
										</dd>
									</div>
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">อายุ</dt>
										<dd className="text-sm font-medium text-foreground tabular-nums">
											{card.ageLabel}
										</dd>
									</div>
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">สายพันธุ์</dt>
										<dd className="text-sm leading-relaxed font-medium text-foreground">
											{card.breedLabel}
										</dd>
									</div>
									<div className="flex min-w-0 flex-col gap-1">
										<dt className="text-xs text-muted-foreground">น้ำหนักล่าสุด</dt>
										<dd className="text-sm font-medium text-foreground tabular-nums">
											{card.weightLabel}
										</dd>
									</div>
								</dl>
							</Item>

							<Item className="gap-4 px-4 py-2" variant="muted">
								<ItemContent className="gap-1">
									<ItemTitle className="text-sm">
										{card.ownerDisplayName}
									</ItemTitle>
									<ItemDescription className="flex items-center gap-2 font-mono text-xs tabular-nums">
										<Phone className="size-3 shrink-0" aria-hidden="true" />
										<span>{card.ownerPhoneLabel}</span>
									</ItemDescription>
								</ItemContent>
								<ItemActions>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										className="min-h-11 min-w-11"
										aria-label={`คัดลอกเบอร์โทรศัพท์ของ ${card.ownerDisplayName}`}
										onClick={() =>
											void copyPhone(card.petId, card.raw.owner.phoneNumber)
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
						</CardContent>

						<CardFooter className="flex flex-wrap items-center justify-between gap-2 px-4">
							<WarningBadge>
								<Clock aria-hidden="true" />
								<span>นัดวัคซีน: รอเชื่อม API</span>
							</WarningBadge>
							<AppButtonLink
								to="/pets/$petId"
								params={{ petId: String(card.petId) }}
								variant="link"
								size="xs"
								className="shrink-0 px-2"
							>
								<span>ดูข้อมูล</span>
								<ChevronRight data-icon="inline-end" aria-hidden="true" />
							</AppButtonLink>
						</CardFooter>
					</Card>
				);
			})}

			{hasNextPage ? (
				<Button
					type="button"
					size="sm"
					variant="outline"
					className="min-h-11 w-full"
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
