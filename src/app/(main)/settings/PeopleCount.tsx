"use client";

import { useOptimistic } from "react";
import { useAction } from "@/components/useAction";
import { Card } from "@/components/ui/Card";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Stepper } from "@/components/ui/Stepper";
import { updatePeopleCountAction } from "@/server/actions/settings";

export function PeopleCount({ peopleCount }: { peopleCount: number }) {
  const { run, error } = useAction();
  const [shownCount, setShownCount] = useOptimistic(peopleCount);

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3">Сколько человек</h2>
        <Stepper
          label="Сколько человек"
          value={shownCount}
          onValueChange={(value) =>
            run(
              () => updatePeopleCountAction(value),
              () => setShownCount(value),
            )
          }
        />
      </div>
      <p className="text-small text-muted">
        Действует на новые планы. Уже составленные не изменятся.
      </p>
      <ErrorMessage>{error}</ErrorMessage>
    </Card>
  );
}
