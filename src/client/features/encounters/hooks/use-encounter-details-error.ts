import { useParams } from "@tanstack/react-router";
import { useMemo } from "react";
import type {
	AppErrorCopyOverride,
	AppErrorKind,
} from "#/client/shared/helpers/app-error";
import { classifyAppError } from "#/client/shared/helpers/app-error";
import { useAppErrorState } from "#/client/shared/hooks/use-app-error-state";
import { useEncounterDetailsErrorContext } from "../contexts/encounter-details-error.context";

const ENCOUNTER_DETAILS_ERROR_OVERRIDES: Partial<
	Record<AppErrorKind, AppErrorCopyOverride>
> = {
	upstream: {
		title: "ไม่สามารถโหลดข้อมูลเคสตรวจรักษาได้",
		description:
			"ระบบยังไม่สามารถดึงข้อมูลเคสหรือเวชระเบียนได้ชั่วคราว กรุณาลองโหลดใหม่อีกครั้ง หรือกลับไปหน้ารายการห้องตรวจ OPD",
	},
	unauthorized: {
		description: "กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อเปิดดูเคสตรวจรักษา",
	},
	forbidden: {
		title: "คุณไม่มีสิทธิ์เข้าถึงเคสตรวจรักษานี้",
		description:
			"บทบาทผู้ใช้งานปัจจุบันไม่ได้รับอนุญาตให้เข้าถึงข้อมูลทางคลินิก กรุณาติดต่อผู้ดูแลระบบหรือกลับไปหน้ารายการเคส",
	},
	"not-found": {
		title: "ไม่พบข้อมูลเคสตรวจรักษารายนี้",
		description:
			"เคสตรวจรักษานี้อาจถูกลบออกจากระบบหรือยังไม่ได้เปิดเคส กรุณากลับไปหน้ารายการห้องตรวจ OPD",
	},
	unexpected: {
		title: "ไม่สามารถเปิดดูเคสตรวจรักษาได้",
		description:
			"เกิดข้อผิดพลาดที่ไม่คาดคิดระหว่างโหลดข้อมูล กรุณาลองใหม่อีกครั้ง หรือกลับไปหน้ารายการห้องตรวจ OPD",
	},
};

export function useEncounterDetailsError() {
	const { error, reset } = useEncounterDetailsErrorContext();
	const params = useParams({ strict: false });

	const rawEncounterId =
		typeof params.encounterId === "string" ? params.encounterId : "";
	const encounterIdBadge = rawEncounterId
		? `ID: #${rawEncounterId}`
		: undefined;

	const presentation = useMemo(
		() =>
			classifyAppError(error, {
				overrides: ENCOUNTER_DETAILS_ERROR_OVERRIDES,
			}),
		[error],
	);

	const state = useAppErrorState({
		reset,
		presentation,
	});

	return {
		encounterIdBadge,
		presentation,
		...state,
	};
}
