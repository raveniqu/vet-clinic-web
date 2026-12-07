import type { ChangeEvent, FormEvent } from "react";
import { useCallback, useMemo, useState } from "react";
import { formatThaiShortDate } from "#/client/shared/helpers/formatters";
import { toast } from "#/client/shared/shadcn/components/ui/toast";
import { PET_MAX_WEIGHT_KG } from "#/shared/schemas/pets.schema";

export interface PetWeightRecordValidationResult {
	weightError: string | null;
	recordedAtError: string | null;
}

export function formatLocalIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export function parseLocalCalendarDate(isoDate: string): Date | undefined {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
	if (!match) return undefined;

	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	const parsed = new Date(year, month - 1, day);

	if (
		parsed.getFullYear() !== year ||
		parsed.getMonth() !== month - 1 ||
		parsed.getDate() !== day
	) {
		return undefined;
	}

	return parsed;
}

export function validatePetWeightRecord(input: {
	weight: string;
	recordedAt: string;
}): PetWeightRecordValidationResult {
	const trimmedWeight = input.weight.trim();
	const numericWeight = Number(trimmedWeight);

	let weightError: string | null = null;
	if (!trimmedWeight) {
		weightError = "กรุณาระบุน้ำหนัก";
	} else if (!/^\d+(\.\d{1,3})?$/.test(trimmedWeight)) {
		weightError = "น้ำหนักต้องเป็นตัวเลข (ทศนิยมไม่เกิน 3 ตำแหน่ง)";
	} else if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
		weightError = "น้ำหนักต้องมากกว่า 0 กก.";
	} else if (numericWeight > PET_MAX_WEIGHT_KG) {
		weightError = "น้ำหนักต้องไม่เกิน 9,999.999 กก.";
	}

	const recordedAtError = parseLocalCalendarDate(input.recordedAt)
		? null
		: "กรุณาเลือกวันที่บันทึก";

	return {
		weightError,
		recordedAtError,
	};
}

export function usePetWeightRecord() {
	const [weight, setWeight] = useState("");
	const [recordedAt, setRecordedAt] = useState(() =>
		formatLocalIsoDate(new Date()),
	);
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);
	const [weightError, setWeightError] = useState<string | null>(null);
	const [recordedAtError, setRecordedAtError] = useState<string | null>(null);

	const selectedDate = useMemo(
		() => (recordedAt ? parseLocalCalendarDate(recordedAt) : undefined),
		[recordedAt],
	);

	const formattedDateLabel = useMemo(() => {
		if (!recordedAt) return null;
		return formatThaiShortDate(recordedAt, "");
	}, [recordedAt]);

	const calendarStartMonth = useMemo(
		() => new Date(new Date().getFullYear() - 30, 0),
		[],
	);

	const calendarEndMonth = useMemo(() => {
		const now = new Date();
		return new Date(now.getFullYear(), now.getMonth());
	}, []);

	const disabledFutureDays = useMemo(() => ({ after: new Date() }), []);

	const defaultMonth = useMemo(
		() => selectedDate ?? new Date(),
		[selectedDate],
	);

	const handleWeightChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			setWeight(event.target.value);
			setWeightError(null);
		},
		[],
	);

	const handleDateSelect = useCallback((date: Date | undefined) => {
		if (date) {
			setRecordedAt(formatLocalIsoDate(date));
		} else {
			setRecordedAt("");
		}
		setRecordedAtError(null);
		setIsCalendarOpen(false);
	}, []);

	const handleSubmit = useCallback(
		(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			const validation = validatePetWeightRecord({ weight, recordedAt });
			setWeightError(validation.weightError);
			setRecordedAtError(validation.recordedAtError);

			if (validation.weightError || validation.recordedAtError) {
				return;
			}

			toast.add({
				title: "รอเชื่อม API",
				description: "ระบบบันทึกน้ำหนักสัตว์เลี้ยงกำลังอยู่ในระหว่างพัฒนา API",
				type: "info",
			});
		},
		[recordedAt, weight],
	);

	return {
		weight,
		weightError,
		recordedAt,
		recordedAtError,
		selectedDate,
		formattedDateLabel,
		calendarStartMonth,
		calendarEndMonth,
		disabledFutureDays,
		defaultMonth,
		isCalendarOpen,
		setIsCalendarOpen,
		handleWeightChange,
		handleDateSelect,
		handleSubmit,
	};
}
