import { useQuery } from "@tanstack/react-query";
import type { ChangeEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import {
	useFormErrors,
	useFormValues,
} from "#/client/shared/hooks/use-multi-step-form";
import { useClinicServicesCreateFormContext } from "../contexts/clinic-services-create-form.context";
import { sanitizeIntegerInput } from "../helpers/clinic-services.helper";
import { DURATION_PRESET_MINUTES } from "../models/clinic-services.model";

const CATALOG_STEP_KEYS = [
	"serviceName",
	"description",
	"defaultDurationMinutes",
	"preBufferMinutes",
	"postBufferMinutes",
	"requiresAppointment",
	"requiresVeterinarian",
	"isTaxable",
	"displayOrder",
] as const;

export function useClinicServicesFieldCatalog() {
	const { form, isSubmitting, setFieldValue } =
		useClinicServicesCreateFormContext();
	const { data: clinicProfile } = useQuery(getClinicProfileQuery());
	const values = useFormValues(form, CATALOG_STEP_KEYS);
	const errors = useFormErrors(form, CATALOG_STEP_KEYS);
	const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

	const totalDurationPreview = useMemo(() => {
		const base = Number(values.defaultDurationMinutes || "0");
		const pre = Number(values.preBufferMinutes || "0");
		const post = Number(values.postBufferMinutes || "0");
		return base + pre + post;
	}, [
		values.defaultDurationMinutes,
		values.preBufferMinutes,
		values.postBufferMinutes,
	]);

	const vatStatusHint = useMemo(() => {
		if (!clinicProfile) {
			return "ไม่สามารถโหลดข้อมูลการตั้งค่า VAT จากโปรไฟล์คลินิกได้ชั่วคราว (สามารถระบุสิทธิ์ภาษีล่วงหน้าได้)";
		}
		if (!clinicProfile.isVatRegistered) {
			return "โปรไฟล์คลินิกตั้งค่าเป็น 'ไม่ได้จดทะเบียน VAT' (สามารถระบุสิทธิ์ภาษีล่วงหน้าได้)";
		}
		return `คิด VAT ${clinicProfile.defaultVatRate.toFixed(2)}% ตามค่าเริ่มต้นในโปรไฟล์คลินิก`;
	}, [clinicProfile]);

	const handleServiceNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue("serviceName", event.target.value);
		},
		[setFieldValue],
	);

	const handleDescriptionChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			setFieldValue("description", event.target.value);
		},
		[setFieldValue],
	);

	const handleDurationPresetSelect = useCallback(
		(minutes: number) => {
			setFieldValue("defaultDurationMinutes", String(minutes));
		},
		[setFieldValue],
	);

	const handleDurationChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"defaultDurationMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
		},
		[setFieldValue],
	);

	const handlePreBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"preBufferMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
		},
		[setFieldValue],
	);

	const handlePostBufferChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"postBufferMinutes",
				sanitizeIntegerInput(event.target.value).slice(0, 3),
			);
		},
		[setFieldValue],
	);

	const handleDisplayOrderChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setFieldValue(
				"displayOrder",
				sanitizeIntegerInput(event.target.value).slice(0, 5),
			);
		},
		[setFieldValue],
	);

	const handleRequiresAppointmentChange = useCallback(
		(checked: boolean) => {
			setFieldValue("requiresAppointment", checked);
		},
		[setFieldValue],
	);

	const handleRequiresVeterinarianChange = useCallback(
		(checked: boolean) => {
			setFieldValue("requiresVeterinarian", checked);
		},
		[setFieldValue],
	);

	const handleIsTaxableChange = useCallback(
		(checked: boolean) => {
			setFieldValue("isTaxable", checked);
		},
		[setFieldValue],
	);

	return {
		values,
		errors,
		isSubmitting,
		isAdvancedOpen,
		setIsAdvancedOpen,
		durationPresets: DURATION_PRESET_MINUTES,
		totalDurationPreview,
		vatStatusHint,
		handleServiceNameChange,
		handleDescriptionChange,
		handleDurationPresetSelect,
		handleDurationChange,
		handlePreBufferChange,
		handlePostBufferChange,
		handleDisplayOrderChange,
		handleRequiresAppointmentChange,
		handleRequiresVeterinarianChange,
		handleIsTaxableChange,
	};
}
