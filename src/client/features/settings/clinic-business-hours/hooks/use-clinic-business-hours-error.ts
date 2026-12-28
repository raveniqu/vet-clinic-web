import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useClinicBusinessHoursErrorContext } from "../contexts/clinic-business-hours-error.context";

const CLINIC_BUSINESS_HOURS_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลเวลาทำการคลินิกได้",
		description:
			"บริการหลักตอบกลับข้อมูลไม่ถูกต้องหรือยังไม่พร้อมใช้งานชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูหรือแก้ไขเวลาทำการคลินิก",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงการตั้งค่าเวลาทำการคลินิก",
		description:
			"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เข้าถึงข้อมูลเวลาทำการคลินิก กรุณาติดต่อผู้ดูแลระบบ",
	},
	unexpected: {
		title: "ไม่สามารถเปิดหน้าตั้งค่าเวลาทำการและวันหยุดได้",
		description: "เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
};

export function useClinicBusinessHoursError() {
	const { error, reset } = useClinicBusinessHoursErrorContext();

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: CLINIC_BUSINESS_HOURS_ERROR_OVERRIDES,
			}),
		[error],
	);

	const state = useAppErrorState({
		reset,
		presentation,
	});

	return {
		presentation,
		...state,
	};
}
