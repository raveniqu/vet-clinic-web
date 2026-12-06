import { Calendar } from "lucide-react";
import { InfoBadge } from "#/client/shared/components/app-badge";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";

export function OwnerAppointments() {
	return (
		<AppCard>
			<AppCardHeader>
				<AppCardTitle>
					<Calendar className="size-4 text-primary" aria-hidden="true" />
					<span>ประวัตินัดหมาย</span>
				</AppCardTitle>
				<AppCardAction>
					<InfoBadge>รอเชื่อม API</InfoBadge>
				</AppCardAction>
			</AppCardHeader>
			<AppCardContent>
				<Empty className="py-10">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Calendar aria-hidden="true" />
						</EmptyMedia>
						<EmptyTitle className="text-base">
							รอเชื่อมต่อข้อมูลระบบนัดหมาย
						</EmptyTitle>
						<EmptyDescription className="text-sm leading-relaxed">
							รายการนัดหมายและคิวตรวจของเจ้าของรายนี้จะแสดงที่นี่เมื่อ Appointments API
							พร้อมใช้งาน
						</EmptyDescription>
					</EmptyHeader>
				</Empty>
			</AppCardContent>
		</AppCard>
	);
}
