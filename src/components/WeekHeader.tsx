import { Calendar, Users } from "lucide-react";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatPeople, formatWeekRange } from "@/lib/format";

type WeekHeaderProps = {
  title: string;
  weekStart: string;
  peopleCount: number;
  illustration: { src: string; width: number; height: number };
};

/** Шапка экранов, которые относятся к неделе: план и покупки. */
export function WeekHeader({
  title,
  weekStart,
  peopleCount,
  illustration,
}: WeekHeaderProps) {
  return (
    <PageHeader
      title={title}
      meta={[
        { icon: <Calendar aria-hidden />, text: formatWeekRange(weekStart) },
        { icon: <Users aria-hidden />, text: formatPeople(peopleCount) },
      ]}
      illustration={<Image {...illustration} alt="" unoptimized />}
    />
  );
}
