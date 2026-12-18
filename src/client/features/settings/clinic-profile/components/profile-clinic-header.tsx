import { Clock, Pencil } from "lucide-react";
import { WarningBadge } from "#/client/shared/components/app-badge";
import { useClinicProfileHeader } from "../hooks/use-clinic-profile-header";

export function ProfileClinicHeader() {
	const { isEditing, updatedAtIso, updatedAtLabel } = useClinicProfileHeader();

	return (
		<div className="flex w-full flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex flex-wrap items-center gap-2">
				<h1 className="text-lg leading-tight font-semibold md:text-2xl">
					ตั้งค่าโปรไฟล์คลินิก
				</h1>
				{isEditing ? (
					<WarningBadge>
						<Pencil aria-hidden="true" />
						<span>กำลังแก้ไข</span>
					</WarningBadge>
				) : null}
			</div>
			<p className="flex items-center gap-1 text-xs text-muted-foreground">
				<Clock className="size-3 shrink-0" aria-hidden="true" />
				<span>
					อัปเดตล่าสุด: <time dateTime={updatedAtIso}>{updatedAtLabel}</time>
				</span>
			</p>
		</div>
	);
}
