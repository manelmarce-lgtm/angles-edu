import type { Exercise } from "@/content/types";
import { ChoiceExercise } from "./ChoiceExercise";
import { GapExercise } from "./GapExercise";
import { ListenPanel } from "./ListenPanel";
import { OrderExercise } from "./OrderExercise";
import { WriteExercise } from "./WriteExercise";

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
  let body;
  switch (exercise.type) {
    case "choice":
      body = <ChoiceExercise exercise={exercise} {...props} />;
      break;
    case "gap":
      body = <GapExercise exercise={exercise} {...props} />;
      break;
    case "order":
      body = <OrderExercise exercise={exercise} {...props} />;
      break;
    case "write":
      body = <WriteExercise exercise={exercise} {...props} />;
      break;
  }
  if (!exercise.audio) return body;
  return (
    <div>
      <ListenPanel key={exercise.id} text={exercise.audio} />
      {body}
    </div>
  );
}
