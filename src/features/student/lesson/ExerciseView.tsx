import type { Exercise } from "@/content/types";
import { ChoiceExercise } from "./ChoiceExercise";
import { GapExercise } from "./GapExercise";
import { OrderExercise } from "./OrderExercise";

/** Muestra el ejercicio según su tipo. Lo usan las lecciones y el repaso de errores. */
export function ExerciseView({
  exercise,
  isLast,
  onResolve,
  onNext,
}: {
  exercise: Exercise;
  isLast: boolean;
  onResolve: (correct: boolean, given: string) => void;
  onNext: () => void;
}) {
  const props = { isLast, onResolve, onNext };
  switch (exercise.type) {
    case "choice":
      return <ChoiceExercise exercise={exercise} {...props} />;
    case "gap":
      return <GapExercise exercise={exercise} {...props} />;
    case "order":
      return <OrderExercise exercise={exercise} {...props} />;
  }
}
