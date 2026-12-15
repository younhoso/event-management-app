"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/utils";
import { eventSchema, type EventFormData } from "@/lib/validations";

const KINDS = [
  { value: "regular", label: "🔁 정기 모임", hint: "수영·헬스 등 반복" },
  { value: "oneoff", label: "⚡ 번개 모임", hint: "일회성 약속" },
] as const;

// 모바일에서 입력창 포커스 시 iOS 자동 확대를 막으려고 16px(text-base) 이상 유지
const FIELD = "h-12 text-base";

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-sm">
        {label}
      </Label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function EventForm({ defaults, cloneTitle }: { defaults?: Partial<EventFormData>; cloneTitle?: string }) {
  const router = useRouter();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      kind: "oneoff",
      capacity: 10,
      fee: 0,
      startTime: "19:00",
      endTime: "21:00",
      ...defaults,
    },
  });

  async function onSubmit(data: EventFormData) {
    // TODO(M2): Supabase events insert + share_code 발급 후 /e/[shareCode]로 이동
    await new Promise((r) => setTimeout(r, 400));
    toast.success(`'${data.title}' 모임을 만들었어요`, {
      description: "연동 전이라 목 데이터로 동작해요",
    });
    router.push("/");
  }

  return (
    <>
      <PageHeader title={cloneTitle ? "다음 회차 만들기" : "모임 만들기"} />
      {cloneTitle && (
        <p className="mx-4 mt-4 rounded-2xl bg-brand-soft p-3 text-sm text-brand">
          '{cloneTitle}' 모임 정보를 가져왔어요. 날짜만 새로 선택하세요.
        </p>
      )}
      <form id="event-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6 px-4 pb-32 pt-6">
        <Field label="모임 이름" htmlFor="title" error={errors.title?.message}>
          <Input id="title" placeholder="예) 화요 아침 수영" className={FIELD} {...register("title")} />
        </Field>

        <Controller
          control={control}
          name="kind"
          render={({ field }) => (
            <Field label="모임 유형" error={errors.kind?.message}>
              <div role="radiogroup" aria-label="모임 유형" className="grid grid-cols-2 gap-2">
                {KINDS.map((k) => (
                  <button
                    key={k.value}
                    type="button"
                    role="radio"
                    aria-checked={field.value === k.value}
                    onClick={() => field.onChange(k.value)}
                    className={cn(
                      "rounded-2xl border p-3 text-left transition-colors",
                      field.value === k.value
                        ? "border-brand bg-brand-soft"
                        : "border-border bg-background"
                    )}
                  >
                    <p className="text-[15px] font-semibold">{k.label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{k.hint}</p>
                  </button>
                ))}
              </div>
            </Field>
          )}
        />

        <Field label="날짜" htmlFor="date" error={errors.date?.message}>
          <Input id="date" type="date" className={FIELD} {...register("date")} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="시작" htmlFor="startTime" error={errors.startTime?.message}>
            <Input id="startTime" type="time" className={FIELD} {...register("startTime")} />
          </Field>
          <Field label="종료" htmlFor="endTime" error={errors.endTime?.message}>
            <Input id="endTime" type="time" className={FIELD} {...register("endTime")} />
          </Field>
        </div>

        <Field label="장소" htmlFor="location" error={errors.location?.message}>
          <Input id="location" placeholder="예) 연남 스포츠센터 수영장" className={FIELD} {...register("location")} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="정원 (명)" htmlFor="capacity" error={errors.capacity?.message}>
            <Input
              id="capacity"
              type="number"
              inputMode="numeric"
              className={FIELD}
              {...register("capacity", { valueAsNumber: true })}
            />
          </Field>
          <Field label="참가비 (원)" htmlFor="fee" error={errors.fee?.message}>
            <Input
              id="fee"
              type="number"
              inputMode="numeric"
              step={1000}
              className={FIELD}
              {...register("fee", { valueAsNumber: true })}
            />
          </Field>
        </div>

        <Field label="모임 소개 (선택)" htmlFor="description" error={errors.description?.message}>
          <Textarea
            id="description"
            rows={4}
            placeholder="준비물, 진행 방식 등을 적어주세요"
            className="text-base"
            {...register("description")}
          />
        </Field>
      </form>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t bg-background/95 backdrop-blur">
        <div className="px-4 py-3">
          <button
            type="submit"
            form="event-form"
            disabled={isSubmitting}
            className="h-14 w-full rounded-2xl bg-brand text-base font-bold text-brand-foreground disabled:opacity-60 active:scale-[0.99]"
          >
            {isSubmitting ? "만드는 중..." : "모임 만들고 링크 받기"}
          </button>
        </div>
      </div>
    </>
  );
}
