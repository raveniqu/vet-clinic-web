import { Plus } from "lucide-react";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import { PetWeightRecordForm } from "../form/pet-weight-record-form";
import { PetWeightRecordTable } from "./pet-weight-record-table";

export function PetWeightRecord() {
	return (
		<AppCard className="col-span-full lg:col-span-5">
			<AppCardHeader>
				<AppCardTitle>
					<Plus className="size-4 text-primary" aria-hidden="true" />
					<span>บันทึกน้ำหนักใหม่</span>
				</AppCardTitle>
			</AppCardHeader>
			<AppCardContent>
				<PetWeightRecordForm />
				<PetWeightRecordTable />
			</AppCardContent>
		</AppCard>
	);
}
