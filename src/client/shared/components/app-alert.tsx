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
}: AppAlertProps) {
	const appearanceClasses = ALERT_CLASSES[alertType].appearance;
	const textClasses = ALERT_CLASSES[alertType].text;
	const Icon = ALERT_CLASSES[alertType].icon;

	return (
		<Alert
			className={`m-px gap-2 rounded-xl border-0 ring ${appearanceClasses} ${textClasses}`}
		>
			<Icon className="shrink-0" />
			<AlertTitle className="font-semibold lg:text-base">{title}</AlertTitle>
			{description ? (
				<AlertDescription className={textClasses}>
					{description}
				</AlertDescription>
			) : null}
			{actions ? <AlertAction>{actions}</AlertAction> : null}
		</Alert>
	);
}
