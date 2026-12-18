import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { useCreateClinicClosureMutation } from "#/client/caches/core/mutates/create-clinic-closure.mutate";
import type {
	ClinicClosureTypeDto,
	ClosureFrequencyModeDto,
} from "#/shared/schemas/core/core-enums.schema";
import {
	calendarDateToIsoDate,
	clampEndDateToStartDate,
	createInitialClosureFormValues,
	describeYearlyPreview,
	mapClosureFormValuesToPayload,
	validateClosureFormValues,
} from "../helpers/clinic-business-hours.helper";
import type {
	ClosureFormFieldErrors,
	ClosureFormValues,
} from "../models/clinic-business-hours.model";

function isClinicClosureType(value: string): value is ClinicClosureTypeDto {
	return (
		value === "PUBLIC_HOLIDAY" ||
		value === "ANNUAL_HOLIDAY" ||
		value === "MAINTENANCE" ||
		value === "EMERGENCY" ||
		value === "SPECIAL_CLOSURE"
	);
}

interface BusinessClosuresFormContextValue {
	values: ClosureFormValues;
	errors: ClosureFormFieldErrors;
	submitError: string | null;
	yearlyPreview: string | null;
	isPending: boolean;
	isStartDateOpen: boolean;
	isEndDateOpen: boolean;
	setIsStartDateOpen: (open: boolean) => void;
	setIsEndDateOpen: (open: boolean) => void;
	handleClosureTypeChange: (value: string | null) => void;
	handleClosureNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
	handleClosureReasonChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
	handleStartDateSelect: (date: Date | undefined) => void;
	handleEndDateSelect: (date: Date | undefined) => void;
	handleFrequencyChange: (nextValues: readonly string[]) => void;
	handleIsAllDayChange: (checked: boolean) => void;
	handleStartTimeChange: (value: string | null) => void;
	handleEndTimeChange: (value: string | null) => void;
	handleReset: () => void;
	handleSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}

const BusinessClosuresFormContext =
	createContext<BusinessClosuresFormContextValue | null>(null);

export function BusinessClosuresFormProvider({
	children,
}: {
	children: ReactNode;
}) {
	const createClosureMutation = useCreateClinicClosureMutation();

	const [values, setValues] = useState<ClosureFormValues>(() =>
		createInitialClosureFormValues(),
	);
	const [errors, setErrors] = useState<ClosureFormFieldErrors>({});
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [isStartDateOpen, setIsStartDateOpen] = useState(false);
	const [isEndDateOpen, setIsEndDateOpen] = useState(false);

	const clearFieldError = useCallback((field: keyof ClosureFormValues) => {
		setErrors((prev) => {
			if (!prev[field]) return prev;
			const next = { ...prev };
			delete next[field];
			return next;
		});
		setSubmitError(null);
	}, []);

	const handleClosureTypeChange = useCallback(
		(value: string | null) => {
			if (!value || !isClinicClosureType(value)) return;
			setValues((prev) => ({ ...prev, closureType: value }));
			clearFieldError("closureType");
		},
		[clearFieldError],
	);

	const handleClosureNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextName = event.target.value;
			setValues((prev) => ({ ...prev, closureName: nextName }));
			clearFieldError("closureName");
		},
		[clearFieldError],
	);

	const handleClosureReasonChange = useCallback(
		(event: ChangeEvent<HTMLTextAreaElement>) => {
			const nextReason = event.target.value;
			setValues((prev) => ({ ...prev, closureReason: nextReason }));
			clearFieldError("closureReason");
		},
		[clearFieldError],
	);

	const handleStartDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			const iso = calendarDateToIsoDate(date);
			setValues((prev) => ({
				...prev,
				startDate: iso,
				endDate: clampEndDateToStartDate(iso, prev.endDate),
			}));
			clearFieldError("startDate");
			clearFieldError("endDate");
			setIsStartDateOpen(false);
		},
		[clearFieldError],
	);

	const handleEndDateSelect = useCallback(
		(date: Date | undefined) => {
			if (!date) return;
			const iso = calendarDateToIsoDate(date);
			setValues((prev) => ({ ...prev, endDate: iso }));
			clearFieldError("endDate");
			setIsEndDateOpen(false);
		},
		[clearFieldError],
	);

	const handleFrequencyChange = useCallback(
		(nextValues: readonly string[]) => {
			const selected = nextValues[0];
			if (selected === "ONCE" || selected === "YEARLY") {
				setValues((prev) => ({
					...prev,
					frequencyMode: selected as ClosureFrequencyModeDto,
				}));
				clearFieldError("endDate");
			}
		},
		[clearFieldError],
	);

	const handleIsAllDayChange = useCallback(
		(checked: boolean) => {
			setValues((prev) => ({ ...prev, isAllDay: checked }));
			clearFieldError("startTime");
			clearFieldError("endTime");
		},
		[clearFieldError],
	);

	const handleStartTimeChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setValues((prev) => ({ ...prev, startTime: value }));
			clearFieldError("startTime");
			clearFieldError("endTime");
		},
		[clearFieldError],
	);

	const handleEndTimeChange = useCallback(
		(value: string | null) => {
			if (!value) return;
			setValues((prev) => ({ ...prev, endTime: value }));
			clearFieldError("endTime");
		},
		[clearFieldError],
	);

	const handleReset = useCallback(() => {
		setValues(createInitialClosureFormValues());
		setErrors({});
		setSubmitError(null);
	}, []);

	const handleSubmit = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			event.stopPropagation();

			const validation = validateClosureFormValues(values);
			if (!validation.isValid) {
				setErrors(validation.errors);
				return;
			}

			setErrors({});
			setSubmitError(null);

			try {
				const payload = mapClosureFormValuesToPayload(values);
				await createClosureMutation.mutateAsync(payload);
				setValues(createInitialClosureFormValues());
			} catch (error) {
				setSubmitError(
					error instanceof Error
						? error.message
						: "ไม่สามารถเพิ่มวันหยุดได้ กรุณาลองอีกครั้ง",
				);
			}
		},
		[createClosureMutation, values],
	);

	const yearlyPreview = useMemo(() => describeYearlyPreview(values), [values]);

	const contextValue = useMemo<BusinessClosuresFormContextValue>(
		() => ({
			values,
			errors,
			submitError,
			yearlyPreview,
			isPending: createClosureMutation.isPending,
			isStartDateOpen,
			isEndDateOpen,
			setIsStartDateOpen,
			setIsEndDateOpen,
			handleClosureTypeChange,
			handleClosureNameChange,
			handleClosureReasonChange,
			handleStartDateSelect,
			handleEndDateSelect,
			handleFrequencyChange,
			handleIsAllDayChange,
			handleStartTimeChange,
			handleEndTimeChange,
			handleReset,
			handleSubmit,
		}),
		[
			createClosureMutation.isPending,
			errors,
			handleClosureNameChange,
			handleClosureReasonChange,
			handleClosureTypeChange,
			handleEndDateSelect,
			handleEndTimeChange,
			handleFrequencyChange,
			handleIsAllDayChange,
			handleReset,
			handleStartDateSelect,
			handleStartTimeChange,
			handleSubmit,
			isEndDateOpen,
			isStartDateOpen,
			submitError,
			values,
			yearlyPreview,
		],
	);

	return (
		<BusinessClosuresFormContext.Provider value={contextValue}>
			{children}
		</BusinessClosuresFormContext.Provider>
	);
}

export function useBusinessClosuresFormContext(): BusinessClosuresFormContextValue {
	const context = useContext(BusinessClosuresFormContext);
	if (!context) {
		throw new Error(
			"useBusinessClosuresFormContext must be used inside BusinessClosuresFormProvider",
		);
	}
	return context;
}
