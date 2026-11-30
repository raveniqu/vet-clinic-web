import { createFileRoute } from "@tanstack/react-router";
import { PetDetailsScreen } from "#/client/features/pets/screens/details";
import { PetDetailsErrorScreen } from "#/client/features/pets/screens/details-error";
import { PetDetailsScreenLoader } from "#/client/features/pets/screens/details-loader";
import { PetDetailsNotFoundScreen } from "#/client/features/pets/screens/details-not-found";

export const Route = createFileRoute("/_private/pets/$petId")({
	component: PetDetailsScreen,
	pendingComponent: PetDetailsScreenLoader,
	errorComponent: PetDetailsErrorScreen,
	notFoundComponent: PetDetailsNotFoundScreen,
});
