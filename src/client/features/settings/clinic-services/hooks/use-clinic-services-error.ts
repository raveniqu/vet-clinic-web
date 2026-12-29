import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useClinicServicesErrorContext } from "../contexts/clinic-services-error.context";

const CLINIC_SERVICES_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลบริการและราคามาตรฐานได้",
		description:
			"บริการหลักตอบกลับข้อมูลไม่ถูกต้องหรือยังไม่พร้อมใช้งานชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูหรือแก้ไขหมวดหมู่และรายการบริการ",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงการตั้งค่าบริการและราคา",
		description:
			"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เข้าถึงข้อมูลบริการและราคาของคลินิก กรุณาติดต่อผู้ดูแลระบบ",
	},
	unexpected: {
		title: "ไม่สามารถเปิดหน้าตั้งค่าบริการและราคามาตรฐานได้",
		description: "เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
};

export function useClinicServicesError() {
	const { error, reset } = useClinicServicesErrorContext();

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: CLINIC_SERVICES_ERROR_OVERRIDES,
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
