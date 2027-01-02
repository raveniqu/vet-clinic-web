import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";

interface ClinicServicesDetailEditStateContextValue {
	isDetailFormDirty: boolean;
	isDetailFormPending: boolean;
	isDetailFormEditing: boolean;
	isPricingRevisionOpen: boolean;
	serviceEditResetNonce: number;
}

interface ClinicServicesDetailEditActionsContextValue {
	getIsDetailFormDirty: () => boolean;
	setIsDetailFormDirty: (dirty: boolean) => void;
	setIsDetailFormPending: (pending: boolean) => void;
	setIsDetailFormEditing: (editing: boolean) => void;
	setIsPricingRevisionOpen: (open: boolean) => void;
	triggerServiceEditReset: () => void;
	resetDetailEditFlags: () => void;
}

const ClinicServicesDetailEditStateContext =
	createContext<ClinicServicesDetailEditStateContextValue | null>(null);
const ClinicServicesDetailEditActionsContext =
	createContext<ClinicServicesDetailEditActionsContextValue | null>(null);

export function ClinicServicesDetailEditStateProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [isDetailFormDirty, setIsDetailFormDirtyState] = useState(false);
	const [isDetailFormPending, setIsDetailFormPending] = useState(false);
	const [isDetailFormEditing, setIsDetailFormEditing] = useState(false);
	const [isPricingRevisionOpen, setIsPricingRevisionOpen] = useState(false);
	const [serviceEditResetNonce, setServiceEditResetNonce] = useState(0);
	const dirtyRef = useRef(false);

	const getIsDetailFormDirty = useCallback(() => dirtyRef.current, []);

	const setIsDetailFormDirty = useCallback((dirty: boolean) => {
		dirtyRef.current = dirty;
		setIsDetailFormDirtyState(dirty);
	}, []);

	const triggerServiceEditReset = useCallback(() => {
		setServiceEditResetNonce((prev) => prev + 1);
	}, []);

	const resetDetailEditFlags = useCallback(() => {
		dirtyRef.current = false;
		setIsDetailFormDirtyState(false);
		setIsDetailFormPending(false);
		setIsDetailFormEditing(false);
		setIsPricingRevisionOpen(false);
	}, []);

	const stateValue = useMemo<ClinicServicesDetailEditStateContextValue>(
		() => ({
			isDetailFormDirty,
			isDetailFormPending,
			isDetailFormEditing,
			isPricingRevisionOpen,
			serviceEditResetNonce,
		}),
		[
			isDetailFormDirty,
			isDetailFormPending,
			isDetailFormEditing,
			isPricingRevisionOpen,
			serviceEditResetNonce,
		],
	);

	const actionsValue = useMemo<ClinicServicesDetailEditActionsContextValue>(
		() => ({
			getIsDetailFormDirty,
			setIsDetailFormDirty,
			setIsDetailFormPending,
			setIsDetailFormEditing,
			setIsPricingRevisionOpen,
			triggerServiceEditReset,
			resetDetailEditFlags,
		}),
		[
			getIsDetailFormDirty,
			setIsDetailFormDirty,
			triggerServiceEditReset,
			resetDetailEditFlags,
		],
	);

	return (
		<ClinicServicesDetailEditActionsContext.Provider value={actionsValue}>
			<ClinicServicesDetailEditStateContext.Provider value={stateValue}>
				{children}
			</ClinicServicesDetailEditStateContext.Provider>
		</ClinicServicesDetailEditActionsContext.Provider>
	);
}

export function useClinicServicesDetailEditStateContext(): ClinicServicesDetailEditStateContextValue {
	const context = useContext(ClinicServicesDetailEditStateContext);
	if (!context) {
		throw new Error(
			"useClinicServicesDetailEditStateContext must be used inside ClinicServicesDetailEditStateProvider",
		);
	}
	return context;
}

export function useClinicServicesDetailEditActionsContext(): ClinicServicesDetailEditActionsContextValue {
	const context = useContext(ClinicServicesDetailEditActionsContext);
	if (!context) {
		throw new Error(
			"useClinicServicesDetailEditActionsContext must be used inside ClinicServicesDetailEditStateProvider",
		);
	}
	return context;
}
