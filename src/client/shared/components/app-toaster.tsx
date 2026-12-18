import {
	CircleCheckIcon,
	InfoIcon,
	Loader2Icon,
	OctagonXIcon,
	TriangleAlertIcon,
} from "lucide-react";
import type { ComponentProps } from "react";
import {
	Toast,
	ToastAction,
	ToastClose,
	ToastContent,
	ToastDescription,
	ToastPortal,
	ToastProvider,
	ToastTitle,
	ToastViewport,
	toast,
	useToastManager,
} from "#/client/shared/shadcn/components/ui/toast";

const TOP_RIGHT_VIEWPORT_CLASSES = "top-4 bottom-auto z-[2147483647]";

const TOP_RIGHT_TOAST_CLASSES =
	"top-0 bottom-auto origin-top [--offset-y:calc(var(--toast-offset-y)+calc(var(--toast-index)*var(--gap))+var(--toast-swipe-movement-y))] [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek))+(var(--shrink)*var(--height))))_scale(var(--scale))] data-starting-style:[transform:translateY(-150%)] [&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(-150%)]";

function AppToastIcon({ type }: { type: string | undefined }) {
	let icon: React.ReactNode = null;

	if (type === "success") {
		icon = <CircleCheckIcon aria-hidden="true" />;
	} else if (type === "info") {
		icon = <InfoIcon aria-hidden="true" />;
	} else if (type === "warning") {
		icon = <TriangleAlertIcon aria-hidden="true" />;
	} else if (type === "error") {
		icon = <OctagonXIcon className="text-destructive" aria-hidden="true" />;
	} else if (type === "loading") {
		icon = <Loader2Icon className="animate-spin" aria-hidden="true" />;
	}

	if (!icon) return null;

	return (
		<span
			data-slot="toast-icon"
			className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
		>
			{icon}
		</span>
	);
}

function AppToastList() {
	const { toasts } = useToastManager();

	return toasts.map((toastItem) => (
		<Toast
			key={toastItem.id}
			toast={toastItem}
			swipeDirection={["up", "right"]}
			className={TOP_RIGHT_TOAST_CLASSES}
		>
			<ToastContent>
				<AppToastIcon type={toastItem.type} />
				<div className="flex min-w-0 flex-1 flex-col gap-1">
					<ToastTitle />
					<ToastDescription />
				</div>
				<ToastAction />
				<ToastClose />
			</ToastContent>
		</Toast>
	));
}

export function AppToaster({
	children,
	toastManager = toast,
	...props
}: ComponentProps<typeof ToastProvider>) {
	return (
		<ToastProvider toastManager={toastManager} {...props}>
			{children}
			<ToastPortal>
				<ToastViewport className={TOP_RIGHT_VIEWPORT_CLASSES}>
					<AppToastList />
				</ToastViewport>
			</ToastPortal>
		</ToastProvider>
	);
}
