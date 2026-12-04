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
import { GhostBadge, NegativeBadge, WarningBadge } from "./app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "./app-card";
import { AppButtonLink } from "./app-link";

export type AppErrorDestinationPath = "/" | "/pets" | "/owners";

export interface AppErrorBackDestination {
	readonly to: AppErrorDestinationPath;
	readonly label: string;
}

export interface AppErrorCardProps {
	readonly presentation: AppErrorPresentation;
	readonly pathname: string;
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
	return Home;
}

export function AppErrorCard({
	presentation,
	pathname,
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
					<GhostBadge className="hidden font-mono sm:inline-flex">
						{presentation.technicalCode ?? "ERROR"}
					</GhostBadge>
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent className="gap-6">
				<Empty className="py-8">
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
					<EmptyContent className="max-w-lg">
						<div className="flex flex-wrap items-center justify-center gap-4">
							{showSignIn ? (
								<AppButtonLink
									to="/sign-in"
									variant={
										primaryActionKey === "sign-in" ? "default" : "outline"
									}
									className="min-h-11 sm:min-h-9"
								>
									<LogIn data-icon="inline-start" aria-hidden="true" />
									<span>เข้าสู่ระบบใหม่</span>
								</AppButtonLink>
							) : null}

							{primaryActionKey === "retry" ? (
								<Button
									type="button"
									variant="default"
									className="min-h-11 sm:min-h-9"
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
							) : null}

							{showBackDestination ? (
								<AppButtonLink
									to={backDestination.to}
									variant={
										primaryActionKey === "destination" ? "default" : "outline"
									}
									className="min-h-11 sm:min-h-9"
								>
									<BackDestinationIcon
										data-icon="inline-start"
										aria-hidden="true"
									/>
									<span>{backDestination.label}</span>
								</AppButtonLink>
							) : null}

							{canGoBack ? (
								<Button
									type="button"
									variant={primaryActionKey === "back" ? "default" : "outline"}
									className="min-h-11 sm:min-h-9"
									onClick={onGoBack}
								>
									<ArrowLeft data-icon="inline-start" aria-hidden="true" />
									<span>ย้อนกลับ</span>
								</Button>
							) : null}

							{primaryActionKey !== "retry" ? (
								<Button
									type="button"
									variant="ghost"
									className="min-h-11 sm:min-h-9"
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
							) : null}
						</div>

						<Collapsible
							open={isDetailsOpen}
							onOpenChange={onDetailsOpenChange}
							className="w-full pt-2"
						>
							<CollapsibleTrigger
								render={
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="min-h-11 text-muted-foreground sm:min-h-8"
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
							<CollapsibleContent className="pt-4 text-left">
								<Alert
									variant="destructive"
									className="gap-2 has-[>svg]:gap-x-4"
								>
									<AlertTriangle aria-hidden="true" />
									<AlertTitle className="text-sm font-semibold">
										ข้อมูลทางเทคนิคสำหรับการตรวจสอบ
									</AlertTitle>
									<AlertDescription className="flex flex-col gap-4 text-sm leading-relaxed">
										<p className="font-mono text-sm break-words">
											{presentation.technicalMessage}
										</p>
										{presentation.technicalStack ? (
											<pre className="max-h-40 overflow-x-auto font-mono text-xs leading-relaxed whitespace-pre-wrap text-destructive/85">
												{presentation.technicalStack}
											</pre>
										) : null}
										<div className="flex justify-end">
											<Button
												type="button"
												size="sm"
												variant="outline"
												aria-label={
													isTechnicalCopied
														? "คัดลอกรายละเอียดทางเทคนิคแล้ว"
														: "คัดลอกรายละเอียดทางเทคนิค"
												}
												className="min-h-11 sm:min-h-8"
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
