import { ArrowRight, Search } from "lucide-react";
import { useQueueQuickSearch } from "#/client/features/appointments/hooks/queue/use-queue-quick-search";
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
import { BUTTON_TRANSLUCENT_STYLE } from "#/client/shared/components/app-link";
import { AppPopoverContent } from "#/client/shared/components/app-popover";
import { AppSpeciesIcon } from "#/client/shared/components/app-species-icon";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import {
	Popover,
	PopoverTrigger,
} from "#/client/shared/shadcn/components/ui/popover";

const TONE_BADGE_MAP = {
	info: InfoBadge,
	warning: WarningBadge,
	success: SuccessBadge,
	negative: NegativeBadge,
	ghost: GhostBadge,
} as const;

export function QueueQuickSearchPopover() {
	const {
		isMobile,
		open,
		handleOpenChange,
		query,
		setQuery,
		results,
		handleSelectHit,
	} = useQueueQuickSearch();

	return (
		<Popover open={open} onOpenChange={handleOpenChange}>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_STYLE}
						size={isMobile ? "icon-sm" : "icon"}
						aria-label="ค้นหาคิวและนัดหมายวันนี้"
					/>
				}
			>
				<Search aria-hidden="true" />
			</PopoverTrigger>
			<AppPopoverContent align="end" className="w-80 gap-3 p-3 sm:w-96">
				<div className="flex flex-col gap-1">
					<p className="text-sm font-semibold">ค้นหาคิว / นัดหมายวันนี้</p>
					<p className="text-xs leading-relaxed text-muted-foreground">
						ค้นหาจากเลขคิว ชื่อสัตว์ รหัส เจ้าของ หรือเบอร์โทร
					</p>
				</div>

				<AppInputGroup>
					<InputGroupAddon>
						<Search
							className="size-4 text-muted-foreground"
							aria-hidden="true"
						/>
					</InputGroupAddon>
					<AppInputGroupInput
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder="พิมพ์คำค้นหา..."
						aria-label="ค้นหาคิวและนัดหมายวันนี้"
					/>
				</AppInputGroup>

				<div className="flex max-h-72 flex-col gap-1 overflow-y-auto">
					{results.length === 0 ? (
						<p className="py-6 text-center text-xs text-muted-foreground">
							ไม่พบรายการคิวหรือนัดหมายที่ตรงกับคำค้นหา
						</p>
					) : (
						results.map((hit) => {
							const StatusBadge = TONE_BADGE_MAP[hit.statusTone];
							return (
								<Button
									key={hit.id}
									type="button"
									variant="ghost"
									size="sm"
									className="h-auto w-full items-start justify-between gap-2 rounded-2xl px-3 py-2 text-left"
									onClick={() => handleSelectHit(hit)}
								>
									<div className="flex min-w-0 flex-1 items-start gap-2">
										<AppSpeciesIcon
											code={hit.speciesGroup}
											className="mt-1 size-4 shrink-0 text-primary"
										/>
										<div className="flex min-w-0 flex-1 flex-col gap-1">
											<div className="flex flex-wrap items-center gap-1">
												<span className="font-mono text-xs font-semibold">
													{hit.codeLabel}
												</span>
												<span className="truncate text-sm font-medium">
													{hit.titleLabel}
												</span>
												<StatusBadge>{hit.statusLabel}</StatusBadge>
												{hit.badgeHint ? (
													<GhostBadge>{hit.badgeHint}</GhostBadge>
												) : null}
											</div>
											<span className="truncate text-xs text-muted-foreground">
												{hit.subtitleLabel}
											</span>
											<span className="truncate text-xs text-muted-foreground">
												{hit.metaLabel}
											</span>
										</div>
									</div>
									<ArrowRight
										className="mt-1 size-4 shrink-0 text-muted-foreground"
										aria-hidden="true"
									/>
								</Button>
							);
						})
					)}
				</div>
			</AppPopoverContent>
		</Popover>
	);
}
