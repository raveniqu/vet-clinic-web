import { cn } from "cn";
import { RefreshCw } from "lucide-react";
import { useClinicServicesError } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-error";
import {
	NegativeBadge,
	WarningBadge,
} from "#/client/shared/components/app-badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function ClinicServicesErrorHeader() {
	const isMobile = useIsMobile();
	const { presentation, isRetrying, retryError } = useClinicServicesError();

	const isWarningTone =
		presentation.kind === "unauthorized" || presentation.kind === "forbidden";

	return (
		<div className="flex w-full flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex flex-wrap items-center gap-2">
				<h1 className="text-lg leading-tight font-semibold md:text-2xl">
					ตั้งค่าบริการและราคามาตรฐาน
				</h1>
				{isWarningTone ? (
					<WarningBadge>{presentation.badgeLabel}</WarningBadge>
				) : (
					<NegativeBadge>{presentation.badgeLabel}</NegativeBadge>
				)}
			</div>
			<Button
				type="button"
				size={isMobile ? "icon-sm" : "sm"}
				variant="outline"
				disabled={isRetrying}
				aria-label={isRetrying ? "กำลังลองโหลดข้อมูลใหม่" : "ลองโหลดข้อมูลใหม่"}
				onClick={() => void retryError()}
			>
				<RefreshCw
					className={cn(
						isRetrying && "animate-spin motion-reduce:animate-none",
					)}
					aria-hidden="true"
				/>
				<span className="sr-only md:not-sr-only">
					{isRetrying ? "กำลังลองโหลดใหม่..." : "ลองโหลดข้อมูลใหม่"}
				</span>
			</Button>
		</div>
	);
}
