import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { getIngredients, getSettings } from "@/server/services/settings";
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
            <Skeleton className="h-96" />
          </>
        }
      >
        <SettingsContent />
      </Suspense>
    </>
  );
}

async function SettingsContent() {
  const [{ peopleCount }, ingredients] = await Promise.all([
    getSettings(),
    getIngredients(),
  ]);
  return (
    <>
      <PeopleCount peopleCount={peopleCount} />
      <ExcludedIngredients ingredients={ingredients} />
    </>
  );
}
