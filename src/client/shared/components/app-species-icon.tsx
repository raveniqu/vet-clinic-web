import {
	Bird,
	Cat,
	Dog,
	LineSquiggle,
	PawPrint,
	Rabbit,
	Rat,
	Turtle,
} from "lucide-react";

interface AppSpeciesIconProps {
	code?: string;
	className?: string;
}

export function AppSpeciesIcon({
	code,
	className = "size-4",
}: AppSpeciesIconProps) {
	switch (code?.trim().toUpperCase()) {
		case "CANINE":
		case "DOG":
		case "สุนัข":
			return <Dog className={className} />;
		case "FELINE":
		case "CAT":
		case "แมว":
			return <Cat className={className} />;
		case "RABBIT":
		case "กระต่าย":
			return <Rabbit className={className} />;
		case "HAMSTER":
		case "แฮมสเตอร์":
			return <Rat className={className} />;
		case "AVIAN":
		case "BIRD":
		case "นก":
			return <Bird className={className} />;
		case "SNAKE":
		case "งู":
			return <LineSquiggle className={className} />;
		case "TURTLE":
		case "เต่า":
			return <Turtle className={className} />;
		default:
			return <PawPrint className={className} />;
	}
}
