import { CalendarDays, ClipboardList, Search, X } from "lucide-react";
import { useAppointmentsQuickSearch } from "#/client/features/appointments/hooks/use-appointments-quick-search";
import type { QuickSearchHit } from "#/client/features/appointments/models/appointments-quick-search.helpers";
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
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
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
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/client/shared/shadcn/components/ui/item";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";
import { Separator } from "#/client/shared/shadcn/components/ui/separator";

function renderStatusBadge(tone: QuickSearchHit["statusTone"], label: string) {
	switch (tone) {
		case "success":
			return <SuccessBadge className="text-xs">{label}</SuccessBadge>;
		case "info":
			return <InfoBadge className="text-xs">{label}</InfoBadge>;
		case "warning":
			return <WarningBadge className="text-xs">{label}</WarningBadge>;
		case "negative":
			return <NegativeBadge className="text-xs">{label}</NegativeBadge>;
		default:
			return <GhostBadge className="text-xs">{label}</GhostBadge>;
	}
}

export function AppointmentsQuickSearch() {
	const {
		isMobile,
		isOpen,
		query,
		hasQuery,
		searchInputRef,
		hits,
		totalMatchedCount,
		isFiltered,
		handleOpenChange,
		handleQueryChange,
		handleClearQuery,
		handleSelectHit,
	} = useAppointmentsQuickSearch();

	return (
		<Popover open={isOpen} onOpenChange={handleOpenChange}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						size={isMobile ? "icon-sm" : "default"}
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						aria-label="ค้นหาข้ามวันและคิวตรวจ"
					/>
				}
			>
				<Search data-icon="inline-start" aria-hidden="true" />
				<span className="sr-only md:not-sr-only">ค้นหาข้ามวัน</span>
			</PopoverTrigger>

			<AppPopoverContent
				align="end"
				sideOffset={8}
				className="flex w-[calc(100vw-2rem)] flex-col gap-0 p-0 sm:w-96"
			>
				<div className="flex flex-col gap-2 p-3">
					<AppInputGroup>
						<InputGroupAddon align="inline-start">
							<Search className="size-4" aria-hidden="true" />
						</InputGroupAddon>
						<AppInputGroupInput
							ref={searchInputRef}
							type="search"
							value={query}
							onChange={handleQueryChange}
							placeholder="ชื่อสัตว์, เจ้าของ, เบอร์โทร, เลขนัด หรือ Q-..."
							aria-label="ค้นหานัดหมายข้ามวันหรือคิวตรวจ"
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

					<p className="mb-0! px-1 text-xs leading-relaxed text-muted-foreground">
						{isFiltered
							? `พบทั้งหมด ${totalMatchedCount} รายการ${
									totalMatchedCount > hits.length
										? ` (แสดง ${hits.length} รายการแรก)`
										: ""
								}`
							: "รายการเด่นวันนี้และนัดหมายล่าสุด — คลิกเพื่อกระโดดดูรายละเอียด"}
					</p>
				</div>

				<Separator />

				{hits.length === 0 ? (
					<div className="p-4">
						<Empty className="gap-3 p-4">
							<EmptyHeader className="gap-2">
								<EmptyMedia variant="icon">
									<Search className="size-4" aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm">
									ไม่พบนัดหมายหรือคิวที่ตรงกับคำค้น
								</EmptyTitle>
								<EmptyDescription className="text-xs leading-relaxed">
									ลองค้นด้วยชื่อสัตว์เลี้ยง เบอร์โทรศัพท์ 4 ตัวท้าย หรือรหัส APT / Q
								</EmptyDescription>
							</EmptyHeader>
							<EmptyContent>
								<Button
									type="button"
									variant="outline"
									size="sm"
									onClick={handleClearQuery}
								>
									ล้างคำค้นหา
								</Button>
							</EmptyContent>
						</Empty>
					</div>
				) : (
					<ul className="m-0 flex max-h-80 list-none flex-col gap-1 overflow-y-auto p-2">
						{hits.map((hit) => (
							<li key={hit.id}>
								<Item
									size="xs"
									className="gap-2 rounded-xl p-0"
									render={
										<button
											type="button"
											onClick={() => handleSelectHit(hit)}
											className="w-full cursor-pointer text-left hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-ring"
										/>
									}
								>
									<ItemMedia className="pt-1 pl-2">
										<AppSpeciesIcon
											code={hit.speciesGroup}
											className="size-4 text-primary"
										/>
									</ItemMedia>
									<ItemContent className="min-w-0 gap-1 py-2 pr-2">
										<div className="flex flex-wrap items-center justify-between gap-2">
											<div className="flex min-w-0 items-center gap-2">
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
												<span className="text-xs font-medium text-muted-foreground tabular-nums">
													{hit.dateLabel}
												</span>
											</div>
											{renderStatusBadge(hit.statusTone, hit.statusLabel)}
										</div>

										<ItemTitle className="truncate text-sm font-semibold text-foreground">
											{hit.titleLabel}
										</ItemTitle>

										<ItemDescription className="line-clamp-1 text-xs leading-relaxed">
											{hit.subtitleLabel}
										</ItemDescription>

										<div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-relaxed text-muted-foreground tabular-nums">
											<span className="truncate">{hit.metaLabel}</span>
											{hit.badgeHint ? (
												<Badge
													variant="secondary"
													className="text-xs tabular-nums"
												>
													{hit.badgeHint}
												</Badge>
											) : null}
										</div>
									</ItemContent>
								</Item>
							</li>
						))}
					</ul>
				)}
			</AppPopoverContent>
		</Popover>
	);
}
