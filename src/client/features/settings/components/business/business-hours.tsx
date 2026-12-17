import { Clock } from "lucide-react";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BusinessHoursActions } from "./business-hours-actions";
import { BusinessHoursSelector } from "./business-hours-selector";

export function BusinessHours() {
	return (
		<div className="w-full">
			<AppFieldSet>
				<AppFieldLegend>
					<Clock />
					<span>ตั้งค่าเวลาทำการ</span>
				</AppFieldLegend>
				<div className="flex flex-col gap-4">
					<div className="grid grid-cols-12 gap-x-4">
						<div className="col-start-3 col-end-7 text-center font-semibold">
							เวลาเปิด
						</div>
						<div className="col-start-7 col-end-11 text-center font-semibold">
							เวลาปิด
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันอาทิตย์</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันจันทร์</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันอังคาร</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันพุธ</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันพฤหัสบดี</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันศุกร์</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
					<div className="grid grid-cols-12 items-center gap-x-4">
						<div className="col-start-1 col-end-3 font-semibold">วันเสาร์</div>
						<div className="col-start-3 col-end-7 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-7 col-end-11 text-center">
							<BusinessHoursSelector />
						</div>
						<div className="col-start-11">
							<BusinessHoursActions />
						</div>
					</div>
				</div>
			</AppFieldSet>
		</div>
	);
}
