import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  Clock,
  Heart,
  Leaf,
  Plus,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/ui/BottomNav";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { pillClasses } from "@/components/ui/pill";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TextInput } from "@/components/ui/TextInput";
import { SegmentedDemo, StepperDemo, ToggleDemo } from "./demos";

export const metadata: Metadata = {
  title: "Компоненты",
  robots: { index: false },
};

// data-state включает вид состояния без мыши, см. @custom-variant в globals.css.
const STATES = [
  { name: "Обычная", props: {} },
  { name: "Наведение", props: { "data-state": "hover" } },
  { name: "Нажатие", props: { "data-state": "pressed" } },
  { name: "Отключена", props: { disabled: true } },
];

// Tailwind находит классы в тексте файла, поэтому пишем их целиком:
// `bg-${name}` он бы не увидел.
const COLORS = [
  { name: "primary", className: "bg-primary" },
  { name: "secondary", className: "bg-secondary" },
  { name: "background", className: "bg-background" },
  { name: "surface", className: "bg-surface" },
  { name: "text", className: "bg-text" },
  { name: "muted", className: "bg-muted" },
  { name: "success", className: "bg-success" },
  { name: "warning", className: "bg-warning" },
  { name: "danger", className: "bg-danger" },
];

export default function UiPage() {
  return (
    <main className="mx-auto flex w-full max-w-app bg-background flex-col gap-8 p-4">
      <PageHeader
        title="Компоненты"
        meta={[
          { icon: <Calendar aria-hidden />, text: "21–27 декабря" },
          { icon: <Users aria-hidden />, text: "На двоих" },
        ]}
        illustration={
          <div className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <Leaf aria-hidden />
          </div>
        }
      />

      <Section title="Цвета">
        <ul className="grid grid-cols-3 gap-3">
          {COLORS.map(({ name, className }) => (
            <li key={name} className="text-caption text-muted">
              <div className={`mb-1 h-12 rounded-md border border-border ${className}`} />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Текст">
        <p className="text-h1">H1 План на неделю</p>
        <p className="text-h2">H2 Ужин на двоих</p>
        <p className="text-h3">H3 Паста с томатами</p>
        <p className="text-body">Body Добавить в список покупок</p>
        <p className="text-small">Small Готовится 25 минут</p>
        <p className="text-caption">Caption На двоих</p>
      </Section>

      <Section title="Скругления и тени">
        <div className="grid grid-cols-4 gap-3 text-center text-caption">
          <div className="rounded-sm bg-secondary-soft py-4">8</div>
          <div className="rounded-md bg-secondary-soft py-4">12</div>
          <div className="rounded-lg bg-secondary-soft py-4">16</div>
          <div className="rounded-xl bg-secondary-soft py-4">24</div>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center text-caption">
          <div className="rounded-md bg-surface py-4 shadow-low">low</div>
          <div className="rounded-md bg-surface py-4 shadow-medium">medium</div>
          <div className="rounded-md bg-surface py-4 shadow-high">high</div>
        </div>
      </Section>

      <Section title="Button: primary">
        <StateGrid>
          {STATES.map(({ name, props }) => (
            <Button key={name} icon={<Plus aria-hidden />} {...props}>
              {name}
            </Button>
          ))}
        </StateGrid>
        <Button fullWidth>Выбрать этот план</Button>
      </Section>

      <Section title="Button: secondary">
        <StateGrid>
          {STATES.map(({ name, props }) => (
            <Button
              key={name}
              variant="secondary"
              icon={<ArrowRightLeft aria-hidden />}
              {...props}
            >
              {name}
            </Button>
          ))}
        </StateGrid>
      </Section>

      <Section title="Button: ghost">
        <StateGrid>
          {STATES.map(({ name, props }) => (
            <Button key={name} variant="ghost" {...props}>
              {name}
              <ArrowRight aria-hidden />
            </Button>
          ))}
        </StateGrid>
      </Section>

      <Section title="IconButton">
        <div className="grid grid-cols-4 gap-3">
          {STATES.map(({ name, props }) => (
            <Labeled key={name} name={name}>
              <IconButton
                label={`Заменить блюдо (${name})`}
                icon={<ArrowRightLeft aria-hidden />}
                {...props}
              />
              <IconButton
                label={`В избранное (${name})`}
                icon={<Heart aria-hidden />}
                {...props}
              />
            </Labeled>
          ))}
        </div>
      </Section>

      <Section title="TextInput">
        <TextInput label="Обычное" placeholder="Нажми, чтобы увидеть фокус" searchIcon />
        <TextInput label="Наведение" placeholder="Наведение" searchIcon data-state="hover" />
        <TextInput label="Отключено" placeholder="Отключено" searchIcon disabled />
        <TextInput label="Без иконки" placeholder="Без иконки" />
      </Section>

      <Section title="Checkbox">
        {STATES.map(({ name, props }) => (
          <div key={name} className="grid grid-cols-2">
            <Checkbox {...props}>{name}</Checkbox>
            <Checkbox defaultChecked {...props}>
              {name}
            </Checkbox>
          </div>
        ))}
      </Section>

      <Section title="Toggle">
        <div className="grid grid-cols-4 gap-3">
          {STATES.map(({ name, props }) => (
            <Labeled key={name} name={name}>
              <ToggleDemo label={`Выключен (${name})`} {...props} />
              <ToggleDemo label={`Включён (${name})`} initialChecked {...props} />
            </Labeled>
          ))}
        </div>
      </Section>

      <Section title="Chip">
        <div className="flex flex-wrap gap-2">
          <Chip>Остатки</Chip>
          <Chip>Исключено 2</Chip>
          <Chip icon={<Leaf aria-hidden />}>С иконкой</Chip>
        </div>
      </Section>

      <Section title="Segmented: выбран ровно один">
        <SegmentedDemo />
      </Section>

      <Section title="Pill: фильтр и исключение">
        <div className="flex flex-wrap gap-2">
          <span className={`${pillClasses(false)} px-4`}>Выключен</span>
          <span className={`${pillClasses(true)} px-4`}>Включён</span>
          <span className={`${pillClasses(true, "exclude")} px-4`}>Не едим</span>
        </div>
      </Section>

      <Section title="Stepper">
        <StepperDemo label="Сколько человек" initialValue={2} />
        <StepperDemo label="Минимум" initialValue={1} />
        <StepperDemo label="Отключён" initialValue={2} disabled />
      </Section>

      <Section title="Card">
        <Card>
          <CardText title="Обычная" />
        </Card>
        <Card interactive data-state="hover">
          <CardText title="Наведение" />
        </Card>
        <Card interactive data-state="pressed">
          <CardText title="Нажатие" />
        </Card>
      </Section>

      <Section title="ProgressBar">
        <ProgressBar label="Ничего не куплено" value={0} max={20} />
        <ProgressBar label="Куплено 12 из 20" value={12} max={20} />
        <ProgressBar label="Куплено всё" value={20} max={20} />
      </Section>

      <Section title="BottomNav">
        <BottomNav activePath="/plan" />
        <BottomNav activePath="/recipes" />
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h3">{title}</h2>
      {children}
    </section>
  );
}

function StateGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

function Labeled({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {children}
      <span className="text-caption text-muted">{name}</span>
    </div>
  );
}

function CardText({ title }: { title: string }) {
  return (
    <>
      <p className="text-body font-semibold">{title}</p>
      <p className="mt-1 flex items-center gap-2 text-small text-muted">
        <Clock aria-hidden className="size-4" />
        25 мин
      </p>
    </>
  );
}
