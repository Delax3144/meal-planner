"use client";

import { type ComponentProps, useState } from "react";
import { Segmented } from "@/components/ui/Segmented";
import { Stepper } from "@/components/ui/Stepper";
import { Toggle } from "@/components/ui/Toggle";

// Toggle и Stepper сами значение не хранят, его держит родитель.
// На витрине таким родителем служат эти две обёртки.

type ToggleDemoProps = Omit<ComponentProps<typeof Toggle>, "checked" | "onCheckedChange"> & {
  initialChecked?: boolean;
};

export function ToggleDemo({ initialChecked = false, ...props }: ToggleDemoProps) {
  const [checked, setChecked] = useState(initialChecked);
  return <Toggle checked={checked} onCheckedChange={setChecked} {...props} />;
}

export function SegmentedDemo() {
  const [value, setValue] = useState(4);
  return (
    <Segmented
      label="Порции"
      options={[2, 4, 6].map((servings) => ({ value: servings, label: String(servings) }))}
      value={value}
      onValueChange={setValue}
    />
  );
}

type StepperDemoProps = Omit<ComponentProps<typeof Stepper>, "value" | "onValueChange"> & {
  initialValue: number;
};

export function StepperDemo({ initialValue, ...props }: StepperDemoProps) {
  const [value, setValue] = useState(initialValue);
  return <Stepper value={value} onValueChange={setValue} {...props} />;
}
