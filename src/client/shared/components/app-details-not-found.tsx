import type { LucideIcon } from "lucide-react";
import { Undo2 } from "lucide-react";
import { GhostBadge, WarningBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppDashboardActions,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export interface AppDetailsNotFoundHeaderProps {
	readonly listTo: "/owners" | "/pets";
	readonly backLabel: string;
	readonly backUseGhostStyle?: boolean;
	readonly title: string;
	readonly idLabel: string;
	readonly entitySubtitle: string;
	readonly createIcon: LucideIcon;
	readonly createLabel: string;
	readonly createDesktopSize?: "sm" | "default";
}

export function AppDetailsNotFoundHeader({
	listTo,
	backLabel,
	backUseGhostStyle = false,
	title,
	idLabel,
	entitySubtitle,
	createIcon: CreateIcon,
	createLabel,
	createDesktopSize = "sm",
}: AppDetailsNotFoundHeaderProps) {
	const isMobile = useIsMobile();

	return (
		<>
			{!isMobile ? (
				<AppButtonLink
					to={listTo}
					size={backUseGhostStyle ? "xs" : "sm"}
					variant={backUseGhostStyle ? "ghost" : "outline"}
					className={
						backUseGhostStyle ? `w-fit ${BUTTON_TRANSLUCENT_HOVER}` : "w-fit"
					}
				>
					<Undo2 aria-hidden="true" />
					<span>{backLabel}</span>
				</AppButtonLink>
			) : null}
			<AppDashboardHeader>
				<AppDashboardTitle className="flex flex-wrap items-center gap-2">
					<span>{title}</span>
					<WarningBadge>404 ไม่พบข้อมูล</WarningBadge>
				</AppDashboardTitle>
				<AppDashboardDescription className="flex items-center gap-2">
					<span className="font-mono">ID: {idLabel}</span>
					<span>·</span>
					<span>{entitySubtitle}</span>
				</AppDashboardDescription>
				<AppDashboardActions>
					<AppButtonLink
						to={listTo}
						search={{ openAddNewForm: true }}
						size={isMobile ? "icon-sm" : createDesktopSize}
						aria-label={createLabel}
					>
						<CreateIcon aria-hidden="true" />
						<span className="sr-only md:not-sr-only">{createLabel}</span>
					</AppButtonLink>
				</AppDashboardActions>
			</AppDashboardHeader>
		</>
	);
}

export interface AppDetailsNotFoundCardProps {
	readonly icon: LucideIcon;
	readonly cardTitle: string;
	readonly emptyTitle: string;
	readonly emptyDescription: string;
	readonly listTo: "/owners" | "/pets";
	readonly backLabel: string;
	readonly createIcon: LucideIcon;
	readonly createLabel: string;
	readonly useTranslucentButtons?: boolean;
}

export function AppDetailsNotFoundCard({
	icon: Icon,
	cardTitle,
	emptyTitle,
	emptyDescription,
	listTo,
	backLabel,
	createIcon: CreateIcon,
	createLabel,
	useTranslucentButtons = false,
}: AppDetailsNotFoundCardProps) {
	return (
		<AppCard className="col-span-full">
			<AppCardHeader>
				<AppCardTitle>
					<Icon className="size-4 text-primary" aria-hidden="true" />
					<span>{cardTitle}</span>
				</AppCardTitle>
				<AppCardAction>
					<GhostBadge className="font-mono">NOT_FOUND</GhostBadge>
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				<Empty className="py-10">
					<EmptyHeader className="max-w-lg">
						<EmptyMedia variant="icon">
							<Icon aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle>{emptyTitle}</EmptyTitle>
						<EmptyDescription className="leading-relaxed text-pretty">
							{emptyDescription}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="max-w-lg">
						<div className="flex flex-wrap items-center justify-center gap-4">
							<AppButtonLink
								to={listTo}
								variant={useTranslucentButtons ? "ghost" : "default"}
								className={
									useTranslucentButtons ? BUTTON_TRANSLUCENT_IDLE : undefined
								}
							>
								<Undo2 data-icon="inline-start" aria-hidden="true" />
								<span>{backLabel}</span>
							</AppButtonLink>
							<AppButtonLink
								to={listTo}
								search={{ openAddNewForm: true }}
								variant={useTranslucentButtons ? "ghost" : "outline"}
								className={
									useTranslucentButtons ? BUTTON_TRANSLUCENT_IDLE : undefined
								}
							>
								<CreateIcon data-icon="inline-start" aria-hidden="true" />
								<span>{createLabel}</span>
							</AppButtonLink>
						</div>
					</EmptyContent>
				</Empty>
			</AppCardContent>
		</AppCard>
	);
}
