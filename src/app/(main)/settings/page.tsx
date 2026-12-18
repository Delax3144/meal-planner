import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { countMatchingRecipes } from "@/server/services/recipes";
import { getIngredients, getSettings } from "@/server/services/settings";
import { DishPreferences } from "./DishPreferences";
import { ExcludedIngredients } from "./ExcludedIngredients";
import { PeopleCount } from "./PeopleCount";

export const metadata: Metadata = { title: "Настройки" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Настройки" />
      <Suspense
        fallback={
          <>
            <Skeleton className="h-28" />
            <Skeleton className="h-80" />
            <Skeleton className="h-48" />
          </>
        }
      >
        <SettingsContent />
      </Suspense>
    </>
  );
}

async function SettingsContent() {
  const [{ peopleCount, preferences }, ingredients] = await Promise.all([
    getSettings(),
    getIngredients(),
  ]);
  const { matching, total } = await countMatchingRecipes(preferences);

  return (
    <>
      <PeopleCount peopleCount={peopleCount} />
      <DishPreferences preferences={preferences} matching={matching} total={total} />
      <ExcludedIngredients ingredients={ingredients} />
    </>
  );
}
