import { cn } from "cn";
import {
	ArrowRight,
	CalendarDays,
	ClipboardList,
	Search,
	X,
} from "lucide-react";
import { useDashboardSearchDialog } from "#/client/features/appointments/hooks/use-dashboard-search-dialog";
import {
	GhostBadge,
	InfoBadge,
	NegativeBadge,
	SuccessBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/client/shared/shadcn/components/ui/dialog";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import { Kbd, KbdGroup } from "#/client/shared/shadcn/components/ui/kbd";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";

const TONE_BADGE_MAP = {
	info: InfoBadge,
	warning: WarningBadge,
	success: SuccessBadge,
	negative: NegativeBadge,
	ghost: GhostBadge,
} as const;

export function DashboardSearchDialog() {
	const {
		isOpen,
		query,
		hasQuery,
		scope,
		counts,
		hits,
		totalMatchedCount,
		isFiltered,
		safeActiveIndex,
		searchInputRef,
		listContainerRef,
		setActiveIndex,
		handleOpenChange,
		handleQueryChange,
		handleClearQuery,
		handleScopeChange,
		handleInputKeyDown,
		handleSelectHit,
	} = useDashboardSearchDialog();

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
				<div className="flex flex-col gap-3 p-4">
					<DialogHeader className="gap-1 pr-8">
						<DialogTitle className="flex items-center gap-2 text-base font-semibold">
							<Search className="size-4 text-primary" aria-hidden="true" />
							<span>ค้นหานัดหมายทั้งหมด</span>
						</DialogTitle>
						<DialogDescription className="text-xs leading-relaxed text-muted-foreground">
							ค้นหาใบนัดหมายทุกวัน สัตว์เลี้ยง เจ้าของ เบอร์โทร รวมถึงคิวตรวจประจำวัน
						</DialogDescription>
					</DialogHeader>

					<AppInputGroup>
						<InputGroupAddon align="inline-start">
							<Search
								className="size-4 text-muted-foreground"
								aria-hidden="true"
							/>
						</InputGroupAddon>
						<AppInputGroupInput
							ref={searchInputRef}
							type="search"
							value={query}
							onChange={handleQueryChange}
							onKeyDown={handleInputKeyDown}
							placeholder="ชื่อสัตว์, เจ้าของ, เบอร์โทร, เลขนัด (APT-...) หรือเลขคิว (Q-...)"
							aria-label="ค้นหานัดหมายทั้งหมดและคิวตรวจ"
							className="text-xs placeholder:text-xs md:text-sm md:placeholder:text-sm"
						/>
						{hasQuery ? (
							<InputGroupAddon align="inline-end">
								<InputGroupButton
									type="button"
									size="icon-xs"
									onClick={handleClearQuery}
									aria-label="ล้างคำค้นหา"
								>
									<X className="size-4" aria-hidden="true" />
								</InputGroupButton>
							</InputGroupAddon>
						) : null}
					</AppInputGroup>

					<Tabs value={scope} onValueChange={handleScopeChange}>
						<AppTabsList className="w-full justify-start">
							<AppTabsTrigger value="ALL" className="gap-2 text-xs md:text-sm">
								<span>ทั้งหมด</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.all}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger
								value="APPOINTMENTS"
								className="gap-2 text-xs md:text-sm"
							>
								<span>นัดหมาย</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.appointments}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger
								value="QUEUES"
								className="gap-2 text-xs md:text-sm"
							>
								<span>คิววันนี้</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.queues}
								</Badge>
							</AppTabsTrigger>
						</AppTabsList>
					</Tabs>
				</div>

				<Separator />

				<div
					ref={listContainerRef}
					className="flex max-h-[52vh] flex-col overflow-y-auto p-2"
				>
					{hits.length === 0 ? (
						<Empty className="gap-3 p-8">
							<EmptyHeader className="gap-2">
								<EmptyMedia variant="icon">
									<Search className="size-4" aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm font-semibold">
									{isFiltered
										? "ไม่พบนัดหมายหรือคิวที่ตรงกับคำค้นหา"
										: "ยังไม่มีรายการแนะนำในหมวดนี้"}
								</EmptyTitle>
								<EmptyDescription className="text-xs leading-relaxed">
									{isFiltered
										? "ลองค้นด้วยชื่อสัตว์เลี้ยง ชื่อเจ้าของ เบอร์โทรศัพท์ 3-4 ตัวท้าย หรือรหัส APT / Q"
										: "พิมพ์คำค้นหาด้านบนเพื่อค้นหานัดหมายย้อนหลังและล่วงหน้าทั้งหมด"}
								</EmptyDescription>
							</EmptyHeader>
							{hasQuery ? (
								<EmptyContent>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className={BUTTON_TRANSLUCENT_HOVER}
										onClick={handleClearQuery}
									>
										ล้างคำค้นหา
									</Button>
								</EmptyContent>
							) : null}
						</Empty>
					) : (
						<ItemGroup className="m-0 flex list-none flex-col gap-1">
							{hits.map((hit, index) => {
								const StatusBadge = TONE_BADGE_MAP[hit.statusTone];
								const isKeyboardActive = index === safeActiveIndex;

								return (
									<Item
										key={hit.id}
										size="xs"
										className={cn(
											"gap-2 rounded-2xl p-0 transition-colors",
											isKeyboardActive && "bg-accent/70",
										)}
										render={
											<button
												type="button"
												data-hit-index={index}
												data-active={isKeyboardActive || undefined}
												onMouseEnter={() => setActiveIndex(index)}
												onClick={() => handleSelectHit(hit)}
												className="flex w-full cursor-pointer items-start gap-2 rounded-2xl px-3 py-2 text-left hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
											/>
										}
									>
										<ItemMedia className="pt-1">
											<AppSpeciesIcon
												code={hit.speciesGroup}
												className="size-4 text-primary"
											/>
										</ItemMedia>

										<ItemContent className="min-w-0 flex-1 gap-1">
											<div className="flex flex-wrap items-center justify-between gap-2">
												<div className="flex min-w-0 flex-wrap items-center gap-2">
													<Badge
														variant="outline"
														className="shrink-0 gap-1 font-mono text-xs tabular-nums"
													>
														{hit.kind === "QUEUE" ? (
															<ClipboardList
																className="size-3"
																aria-hidden="true"
															/>
														) : (
															<CalendarDays
																className="size-3"
																aria-hidden="true"
															/>
														)}
														<span>{hit.codeLabel}</span>
													</Badge>

													{hit.isToday ? (
														<InfoBadge className="tabular-nums">
															{hit.dateBadgeLabel}
														</InfoBadge>
													) : (
														<Badge variant="ghost" className="tabular-nums">
															{hit.dateBadgeLabel}
														</Badge>
													)}
												</div>

												<div className="flex flex-wrap items-center gap-1">
													<StatusBadge>{hit.statusLabel}</StatusBadge>
													{hit.badgeHint ? (
														<GhostBadge className="font-mono tabular-nums">
															{hit.badgeHint}
														</GhostBadge>
													) : null}
												</div>
											</div>

											<ItemTitle className="truncate text-sm font-semibold text-foreground">
												{hit.titleLabel}
											</ItemTitle>

											<ItemDescription className="line-clamp-1 text-xs leading-relaxed">
												{hit.subtitleLabel}
											</ItemDescription>

											<span className="truncate text-xs leading-relaxed text-muted-foreground tabular-nums">
												{hit.metaLabel}
											</span>
										</ItemContent>

										<ArrowRight
											className="mt-1 size-4 shrink-0 text-muted-foreground"
											aria-hidden="true"
										/>
									</Item>
								);
							})}
						</ItemGroup>
					)}
				</div>

				<Separator />

				<div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground">
					<span className="tabular-nums">
						{isFiltered
							? `พบทั้งหมด ${totalMatchedCount} รายการ${
									totalMatchedCount > hits.length
										? ` (แสดง ${hits.length} รายการแรก)`
										: ""
								}`
							: `รายการสำคัญวันนี้และนัดหมายล่าสุด (${hits.length} จาก ${totalMatchedCount} รายการ)`}
					</span>

					<KbdGroup className="hidden sm:inline-flex">
						<Kbd>↑</Kbd>
						<Kbd>↓</Kbd>
						<span>เลือก</span>
						<Kbd>Enter</Kbd>
						<span>เปิดรายละเอียด</span>
						<Kbd>Esc</Kbd>
						<span>ปิด</span>
					</KbdGroup>
				</div>
			</DialogContent>
		</Dialog>
	);
}
