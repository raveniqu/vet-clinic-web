import { createContext, useCallback, useContext, useState } from "react";
import type { AppointmentNewSheetPrefill } from "#/client/features/appointments/models/appointment/appointment.model";

const TOTAL_STEPS = 3;

interface NewAppointmentSheetContextValue {
	open: boolean;
	setOpen: (open: boolean) => void;
	prefill: AppointmentNewSheetPrefill | null;
	openWithPrefill: (prefill?: AppointmentNewSheetPrefill) => void;
	currentStep: number;
	totalStep: number;
	isFirstStep: boolean;
	isLastStep: boolean;
	goToNextStep: () => void;
	goToPrevStep: () => void;
	resetAndClose: () => void;
}

const NewAppointmentSheetContext =
	createContext<NewAppointmentSheetContextValue | null>(null);

export function AppointmentNewSheetProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const [currentStep, setCurrentStep] = useState(1);
	const [prefill, setPrefill] = useState<AppointmentNewSheetPrefill | null>(
		null,
	);

	const handleOpenChange = useCallback((nextOpen: boolean) => {
		setOpen(nextOpen);
		if (!nextOpen) {
			setCurrentStep(1);
			setPrefill(null);
		}
	}, []);

	const openWithPrefill = useCallback(
		(nextPrefill?: AppointmentNewSheetPrefill) => {
			setPrefill(nextPrefill ?? null);
			setCurrentStep(1);
			setOpen(true);
		},
		[],
	);

	const goToNextStep = useCallback(() => {
		setCurrentStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
	}, []);

	const goToPrevStep = useCallback(() => {
		setCurrentStep((prev) => Math.max(1, prev - 1));
	}, []);

	const resetAndClose = useCallback(() => {
		setOpen(false);
		setCurrentStep(1);
		setPrefill(null);
	}, []);

	return (
		<NewAppointmentSheetContext.Provider
			value={{
				open,
				setOpen: handleOpenChange,
				prefill,
				openWithPrefill,
				currentStep,
				totalStep: TOTAL_STEPS,
				isFirstStep: currentStep === 1,
				isLastStep: currentStep === TOTAL_STEPS,
				goToNextStep,
				goToPrevStep,
				resetAndClose,
			}}
		>
			{children}
		</NewAppointmentSheetContext.Provider>
	);
}

export function useAppointmentNewSheetContext() {
	const context = useContext(NewAppointmentSheetContext);
	if (!context) {
		throw new Error(
			"useAppointmentNewSheetContext must be used within AppointmentNewSheetProvider",
		);
	}
	return context;
}
