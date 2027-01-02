import { LayoutList } from "lucide-react";
import { useClinicServicesEmptyState } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-empty-state";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { BUTTON_TRANSLUCENT_HOVER } from "#/client/shared/components/app-link";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function ClinicServicesEmptyState() {
	const { hasActiveFilters, handleOpenCreateService, handleResetFilters } =
		useClinicServicesEmptyState();

	return (
		<AppCard className="min-h-0 w-full flex-1">
			<AppCardHeader className="shrink-0">
				<AppCardTitle>
					<LayoutList
						className="size-4 shrink-0 text-primary"
						aria-hidden="true"
					/>
					<span>หมวดหมู่และรายการบริการ</span>
				</AppCardTitle>
			</AppCardHeader>

			<AppCardContent className="min-h-0 flex-1 justify-center">
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<LayoutList className="size-6" aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle>ไม่พบบริการหรือหมวดหมู่ที่ค้นหา</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							{hasActiveFilters
								? "ลองปรับคำค้นหา ตัวกรองสถานะ หรือล้างตัวกรองเพื่อดูหมวดหมู่ทั้งหมด"
								: "เริ่มต้นด้วยการเพิ่มหมวดหมู่หรือรายการบริการแรกของคลินิก"}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						{hasActiveFilters ? (
							<Button
								type="button"
								variant="ghost"
								className={BUTTON_TRANSLUCENT_HOVER}
								onClick={handleResetFilters}
							>
								ล้างตัวกรองทั้งหมด
							</Button>
						) : (
							<Button type="button" onClick={handleOpenCreateService}>
								เพิ่มบริการแรก
							</Button>
						)}
					</EmptyContent>
				</Empty>
			</AppCardContent>
		</AppCard>
	);
}
