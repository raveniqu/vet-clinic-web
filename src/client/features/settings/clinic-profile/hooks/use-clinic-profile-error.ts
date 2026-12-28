import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useClinicProfileErrorContext } from "../contexts/clinic-profile-error.context";

const CLINIC_PROFILE_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	"not-found": {
		title: "ยังไม่มีข้อมูลโปรไฟล์คลินิกในระบบ",
		description:
			"ไม่พบข้อมูลโปรไฟล์คลินิกเริ่มต้นจากเซิร์ฟเวอร์ กรุณาตรวจสอบการตั้งค่าข้อมูลเริ่มต้น (seed) หรือลองโหลดข้อมูลใหม่อีกครั้ง",
	},
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลโปรไฟล์คลินิกได้",
		description:
			"บริการหลักตอบกลับข้อมูลไม่ถูกต้องหรือยังไม่พร้อมใช้งานชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูหรือแก้ไขการตั้งค่าโปรไฟล์คลินิก",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงการตั้งค่าโปรไฟล์คลินิก",
		description:
			"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เข้าถึงข้อมูลโปรไฟล์คลินิก กรุณาติดต่อผู้ดูแลระบบ",
	},
	unexpected: {
		title: "ไม่สามารถเปิดหน้าตั้งค่าโปรไฟล์คลินิกได้",
		description: "เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองโหลดข้อมูลใหม่อีกครั้ง",
	},
};

export function useClinicProfileError() {
	const { error, reset } = useClinicProfileErrorContext();

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: CLINIC_PROFILE_ERROR_OVERRIDES,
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
