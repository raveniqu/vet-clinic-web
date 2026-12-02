import { useParams } from "@tanstack/react-router";
import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { usePetDetailsErrorContext } from "../contexts/pet-details-error.context";

const PET_DETAILS_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลสัตว์เลี้ยงได้",
		description:
			"บริการหลักตอบกลับข้อมูลไม่ถูกต้องหรือยังไม่พร้อมใช้งานชั่วคราว กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือกลับไปหน้าสัตว์เลี้ยง",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดูประวัติและรายละเอียดสัตว์เลี้ยง",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงข้อมูลสัตว์เลี้ยงรายนี้",
		description:
			"บัญชีผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เปิดดูประวัติสัตว์เลี้ยง กรุณาติดต่อผู้ดูแลระบบหรือกลับไปหน้าสัตว์เลี้ยง",
	},
	"not-found": {
		title: "ไม่พบข้อมูลสัตว์เลี้ยงรายนี้",
		description: "ข้อมูลสัตว์เลี้ยงอาจถูกลบออกจากระบบแล้ว หรือรหัสสัตว์เลี้ยงไม่ถูกต้อง",
	},
	unexpected: {
		title: "ไม่สามารถเปิดดูประวัติสัตว์เลี้ยงได้",
		description:
			"เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองโหลดข้อมูลใหม่อีกครั้ง หรือกลับไปหน้าสัตว์เลี้ยง",
	},
};

export function usePetDetailsError() {
	const { error, reset } = usePetDetailsErrorContext();
	const params = useParams({ strict: false });

	const rawPetId = typeof params.petId === "string" ? params.petId : "";
	const petIdBadge = rawPetId ? `ID: #${rawPetId}` : undefined;

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: PET_DETAILS_ERROR_OVERRIDES,
			}),
		[error],
	);

	const state = useAppErrorState({
		reset,
		presentation,
	});

	return {
		petIdBadge,
		presentation,
		...state,
	};
}
