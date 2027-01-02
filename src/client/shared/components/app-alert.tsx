import { cn } from "cn";
import {
	CheckCircle,
	MessageCircleExclamationPoint,
	ShieldExclamationPoint,
	TriangleExclamationPoint,
} from "lucide-react";
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "../shadcn/components/ui/alert";

interface AppAlertProps {
	alertType?: "success" | "warning" | "info" | "negative" | "ghost";
	title: React.ReactNode | string;
	description?: React.ReactNode | string;
	actions?: React.ReactNode | string;
	actionLayout?: "inline" | "bottom" | "top-right";
}

const ALERT_CLASSES = {
	success: {
		appearance: "bg-success/5 ring-success/50 dark:bg-success/15",
		text: "text-success",
		icon: CheckCircle,
	},
	warning: {
		appearance: "bg-warning/5 ring-warning/50 dark:bg-warning/15",
		text: "text-warning",
		icon: ShieldExclamationPoint,
	},
	info: {
		appearance: "bg-info/5 ring-info/50 dark:bg-info/15",
		text: "text-info",
		icon: MessageCircleExclamationPoint,
	},
	negative: {
		appearance: "bg-destructive/5 ring-destructive/50 dark:bg-destructive/15",
		text: "text-destructive",
		icon: TriangleExclamationPoint,
	},
	ghost: {
		appearance: "bg-secondary ring-foreground/50 dark:bg-secondary",
		text: "text-muted-foreground",
		icon: MessageCircleExclamationPoint,
	},
};

export function AppAlert({
	alertType = "ghost",
	title,
	description,
	actions,
	actionLayout = "inline",
}: AppAlertProps) {
	const appearanceClasses = ALERT_CLASSES[alertType].appearance;
	const textClasses = ALERT_CLASSES[alertType].text;
	const Icon = ALERT_CLASSES[alertType].icon;
	const isBottomActions = actionLayout === "bottom" && Boolean(actions);
	const isTopRightActions = actionLayout === "top-right" && Boolean(actions);

	return (
		<Alert
			className={cn(
				"m-px gap-2 rounded-xl border-0 ring",
				appearanceClasses,
				textClasses,
				isBottomActions && "gap-y-2 has-data-[slot=alert-action]:pr-4",
				isTopRightActions &&
					"gap-y-2 has-data-[slot=alert-action]:pr-4 has-[>svg]:grid-cols-[auto_minmax(0,1fr)_auto]",
			)}
		>
			<Icon className="shrink-0" aria-hidden="true" />
			<AlertTitle className="leading-snug font-semibold lg:text-base">
				{title}
			</AlertTitle>
			{description ? (
				<AlertDescription
					className={cn(
						"leading-relaxed",
						textClasses,
						isTopRightActions && "col-span-2",
					)}
				>
					{description}
				</AlertDescription>
			) : null}
			{actions ? (
				isBottomActions ? (
					<AlertAction className="static col-start-2 mt-2 flex flex-wrap items-center gap-2">
						{actions}
					</AlertAction>
				) : isTopRightActions ? (
					<AlertAction className="static col-start-3 row-start-1 self-start justify-self-end">
						{actions}
					</AlertAction>
				) : (
					<AlertAction>{actions}</AlertAction>
				)
			) : null}
		</Alert>
	);
}
