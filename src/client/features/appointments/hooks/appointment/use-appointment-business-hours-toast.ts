import { useEffect, useRef } from "react";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import { useAppointmentsBoardData } from "./use-appointments";

export function useAppointmentBusinessHoursToast() {
	const { businessHoursStatus } = useAppointmentsBoardData();
	const hasNotifiedRef = useRef(false);

	useEffect(() => {
		if (businessHoursStatus !== "error") {
			hasNotifiedRef.current = false;
			return;
		}
		if (hasNotifiedRef.current) return;
		hasNotifiedRef.current = true;

		toast.add({
			title: "ไม่สามารถโหลดเวลาทำการคลินิกได้",
			description:
				"ระบบจะแสดงตารางเวลามาตรฐาน (08:00–21:00 น.) ชั่วคราว และข้ามการตรวจนอกเวลาทำการจนกว่าจะโหลดสำเร็จ",
			type: "warning",
		});
	}, [businessHoursStatus]);
}
