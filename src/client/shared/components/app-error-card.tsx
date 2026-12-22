import { cn } from "cn";
import {
	AlertTriangle,
	ArrowLeft,
	Check,
	ChevronDown,
	Copy,
	FileQuestion,
	Home,
	LogIn,
	PawPrint,
	RefreshCw,
	ShieldAlert,
	Stethoscope,
	WifiOff,
} from "lucide-react";
import type { AppErrorPresentation } from "../helpers/app-error";
import {
	Alert,
	AlertDescription,
	AlertTitle,
} from "../shadcn/components/ui/alert";
import { Button } from "../shadcn/components/ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "../shadcn/components/ui/collapsible";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "../shadcn/components/ui/empty";
import { useIsMobile } from "../shadcn/hooks/use-mobile";
import { GhostBadge, NegativeBadge, WarningBadge } from "./app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "./app-card";
import { AppButtonLink, BUTTON_TRANSLUCENT_HOVER } from "./app-link";

export type AppErrorDestinationPath = "/" | "/pets" | "/owners" | "/encounters";

export interface AppErrorBackDestination {
	readonly to: AppErrorDestinationPath;
	readonly label: string;
}

export interface AppErrorCardProps {
	readonly presentation: AppErrorPresentation;
	readonly pathname: string;
	readonly redirectHref?: string;
	readonly canGoBack: boolean;
	readonly isDetailsOpen: boolean;
	readonly isRetrying: boolean;
	readonly isTechnicalCopied: boolean;
	readonly headerTitle?: string;
	readonly contextBadgeLabel?: string;
	readonly backDestination?: AppErrorBackDestination;
	readonly onDetailsOpenChange: (open: boolean) => void;
	readonly onRetry: () => Promise<void> | void;
	readonly onGoBack: () => void;
	readonly onCopyTechnicalDetails: () => Promise<void> | void;
}

const DEFAULT_BACK_DESTINATION: AppErrorBackDestination = {
	to: "/",
	label: "กลับหน้าหลัก",
};

function getStatusIcon(kind: AppErrorPresentation["kind"]) {
	switch (kind) {
		case "upstream":
			return WifiOff;
		case "unauthorized":
		case "forbidden":
			return ShieldAlert;
		case "not-found":
			return FileQuestion;
		default:
			return AlertTriangle;
	}
}

function getDestinationIcon(to: AppErrorDestinationPath) {
	if (to === "/pets") {
		return PawPrint;
	}
	if (to === "/encounters") {
		return Stethoscope;
	}
	return Home;
}

export function AppErrorCard({
	presentation,
	pathname,
	redirectHref,
	canGoBack,
	isDetailsOpen,
	isRetrying,
	isTechnicalCopied,
	headerTitle = "สถานะการแสดงผล",
	contextBadgeLabel,
	backDestination = DEFAULT_BACK_DESTINATION,
	onDetailsOpenChange,
	onRetry,
	onGoBack,
	onCopyTechnicalDetails,
}: AppErrorCardProps) {
	const StatusIcon = getStatusIcon(presentation.kind);
	const BackDestinationIcon = getDestinationIcon(backDestination.to);

	const isAtSignIn = pathname === "/sign-in";
	const isAtBackDestination = pathname === backDestination.to;
	const rawRedirect = redirectHref ?? pathname;
	const signInRedirect =
		rawRedirect.startsWith("/") &&
		!rawRedirect.startsWith("//") &&
		rawRedirect.split(/[?#]/)[0] !== "/sign-in"
			? rawRedirect
			: undefined;

	const showSignIn = presentation.primaryAction === "sign-in" && !isAtSignIn;
	const showBackDestination = !isAtBackDestination;

	const primaryActionKey: "sign-in" | "destination" | "back" | "retry" =
		showSignIn
			? "sign-in"
			: presentation.primaryAction === "home"
				? showBackDestination
					? "destination"
					: canGoBack
						? "back"
						: "retry"
				: "retry";

	const isMobile = useIsMobile();

	return (
		<AppCard className="col-span-full w-full">
			<AppCardHeader>
				<AppCardTitle>
					<StatusIcon
						className={cn(
							"size-4 shrink-0",
							presentation.tone === "warning"
								? "text-warning"
								: "text-destructive",
						)}
						aria-hidden="true"
					/>
					<span className="truncate">{headerTitle}</span>
				</AppCardTitle>
				<AppCardAction>
					{contextBadgeLabel ? (
						<GhostBadge className="font-mono">{contextBadgeLabel}</GhostBadge>
					) : null}
					{presentation.tone === "warning" ? (
						<WarningBadge>{presentation.badgeLabel}</WarningBadge>
					) : (
						<NegativeBadge>{presentation.badgeLabel}</NegativeBadge>
					)}
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent className="min-w-0 gap-6">
				<Empty className="px-0 py-6 sm:px-6 sm:py-8">
					<EmptyHeader className="max-w-lg">
						<EmptyMedia variant="icon">
							<StatusIcon aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-balance">
							{presentation.title}
						</EmptyTitle>
						<EmptyDescription className="leading-relaxed text-pretty">
							{presentation.description}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent className="w-full max-w-lg min-w-0">
						<div className="flex flex-wrap items-center justify-center gap-4">
							{canGoBack ? (
								<Button
									type="button"
									size={isMobile ? "xs" : "sm"}
									variant={primaryActionKey === "back" ? "default" : "ghost"}
									className={
										primaryActionKey === "back"
											? undefined
											: BUTTON_TRANSLUCENT_HOVER
									}
									onClick={onGoBack}
								>
									<ArrowLeft data-icon="inline-start" aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
							) : null}

							<Button
								type="button"
								variant={primaryActionKey === "retry" ? "default" : "ghost"}
								size={isMobile ? "xs" : "sm"}
								className={
									primaryActionKey === "retry"
										? undefined
										: BUTTON_TRANSLUCENT_HOVER
								}
								disabled={isRetrying}
								onClick={() => void onRetry()}
							>
								<RefreshCw
									data-icon="inline-start"
									className={cn(
										isRetrying && "animate-spin motion-reduce:animate-none",
									)}
									aria-hidden="true"
								/>
								<span>
									{isRetrying ? "กำลังลองโหลดใหม่..." : "ลองโหลดข้อมูลใหม่"}
								</span>
							</Button>

							{showBackDestination ? (
								<AppButtonLink
									to={backDestination.to}
									variant={
										primaryActionKey === "destination" ? "default" : "ghost"
									}
									size={isMobile ? "xs" : "sm"}
									className={
										primaryActionKey === "destination"
											? undefined
											: BUTTON_TRANSLUCENT_HOVER
									}
								>
									<BackDestinationIcon
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>{backDestination.label}</span>
								</AppButtonLink>
							) : null}

							{showSignIn ? (
								<AppButtonLink
									to="/sign-in"
									search={
										signInRedirect ? { redirect: signInRedirect } : undefined
									}
									size={isMobile ? "xs" : "sm"}
									variant={
										primaryActionKey === "sign-in" ? "default" : "outline"
									}
								>
									<LogIn data-icon="inline-start" aria-hidden="true" />
									<span>เข้าสู่ระบบใหม่</span>
								</AppButtonLink>
							) : null}
						</div>

						<Collapsible
							open={isDetailsOpen}
							onOpenChange={onDetailsOpenChange}
							className="w-full min-w-0 pt-2"
						>
							<CollapsibleTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size={isMobile ? "xs" : "sm"}
										className="text-muted-foreground sm:min-h-8"
									/>
								}
							>
								<span>
									{isDetailsOpen
										? "ซ่อนรายละเอียดทางเทคนิค"
										: "ดูรายละเอียดทางเทคนิค"}
								</span>
								<ChevronDown
									className={cn(
										"size-4 transition-transform duration-150 motion-reduce:transition-none",
										isDetailsOpen && "rotate-180",
									)}
									aria-hidden="true"
								/>
							</CollapsibleTrigger>
							<CollapsibleContent className="w-full min-w-0 pt-4 text-left">
								<Alert
									variant="destructive"
									className="min-w-0 gap-2 has-[>svg]:grid-cols-[auto_minmax(0,1fr)] has-[>svg]:gap-x-4"
								>
									<AlertTriangle aria-hidden="true" />
									<AlertTitle className="min-w-0 text-sm font-semibold text-wrap">
										ข้อมูลทางเทคนิคสำหรับการตรวจสอบ
									</AlertTitle>
									<AlertDescription className="flex w-full min-w-0 flex-col gap-4 text-sm leading-relaxed text-wrap md:text-wrap [&_p:not(:last-child)]:mb-0">
										<p className="min-w-0 font-mono text-sm wrap-anywhere">
											{presentation.technicalMessage}
										</p>
										{presentation.technicalStack ? (
											<pre className="max-h-40 w-full min-w-0 overflow-auto font-mono text-xs leading-relaxed wrap-anywhere whitespace-pre-wrap text-destructive/85">
												{presentation.technicalStack}
											</pre>
										) : null}
										<div className="flex justify-end">
											<Button
												type="button"
												size={isMobile ? "xs" : "sm"}
												variant="ghost"
												aria-label={
													isTechnicalCopied
														? "คัดลอกรายละเอียดทางเทคนิคแล้ว"
														: "คัดลอกรายละเอียดทางเทคนิค"
												}
												onClick={() => void onCopyTechnicalDetails()}
											>
												{isTechnicalCopied ? (
													<Check data-icon="inline-start" aria-hidden="true" />
												) : (
													<Copy data-icon="inline-start" aria-hidden="true" />
												)}
												<span>
													{isTechnicalCopied ? "คัดลอกแล้ว" : "คัดลอกรายละเอียด"}
												</span>
											</Button>
										</div>
									</AlertDescription>
								</Alert>
							</CollapsibleContent>
						</Collapsible>
					</EmptyContent>
				</Empty>
			</AppCardContent>
		</AppCard>
	);
}
