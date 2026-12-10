import { createContext, useCallback, useContext, useState } from "react";

const TOTAL_STEPS = 3;

interface NewAppointmentSheetContextValue {
	open: boolean;
	setOpen: (open: boolean) => void;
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

export function NewAppointmentSheetProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const [currentStep, setCurrentStep] = useState(1);

	const handleOpenChange = useCallback((nextOpen: boolean) => {
		setOpen(nextOpen);
		if (!nextOpen) {
			setCurrentStep(1);
		}
	}, []);

	const goToNextStep = useCallback(() => {
		setCurrentStep((prev) => Math.min(TOTAL_STEPS, prev + 1));
	}, []);

	const goToPrevStep = useCallback(() => {
		setCurrentStep((prev) => Math.max(1, prev - 1));
	}, []);

	const resetAndClose = useCallback(() => {
		setOpen(false);
		setCurrentStep(1);
	}, []);

	return (
		<NewAppointmentSheetContext.Provider
			value={{
				open,
				setOpen: handleOpenChange,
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

export function useNewAppointmentSheetContext() {
	const context = useContext(NewAppointmentSheetContext);
	if (!context) {
		throw new Error(
			"useNewAppointmentSheetContext must be used within NewAppointmentSheetProvider",
		);
	}
	return context;
}
