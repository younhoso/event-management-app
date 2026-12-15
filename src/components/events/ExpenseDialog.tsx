"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { expenseSchema, type ExpenseFormData } from "@/lib/validations";
import type { Attendee } from "@/types/event";

interface ExpenseDialogProps {
  payers: Attendee[];
  onAdd: (data: ExpenseFormData) => void;
  triggerClassName?: string;
  triggerLabel?: string;
}

// 모바일에서는 엄지가 닿는 하단 시트(아래에서 위로 슬라이드)로 띄운다
export function ExpenseDialog({
  payers,
  onAdd,
  triggerClassName,
  triggerLabel = "비용 추가",
}: ExpenseDialogProps) {
  const [open, setOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: { title: "", payerId: payers[0]?.id ?? "" },
  });

  function submit(data: ExpenseFormData) {
    onAdd(data);
    toast.success("비용을 추가했어요");
    reset({ title: "", payerId: data.payerId });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={triggerClassName}>
          <Plus className="size-4" />
          {triggerLabel}
        </button>
      </DialogTrigger>
      <DialogContent side="bottom">
        <DialogHeader>
          <DialogTitle>비용 추가</DialogTitle>
          <DialogDescription>결제한 금액을 입력하면 출석자 기준으로 1/N 계산돼요.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="expense-title">항목명</Label>
            <Input id="expense-title" placeholder="예) 레인 대여료" className="h-12 text-base" {...register("title")} />
            {errors.title && <p role="alert" className="text-sm text-destructive">{errors.title.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="expense-amount">금액 (원)</Label>
            <Input
              id="expense-amount"
              type="number"
              inputMode="numeric"
              placeholder="0"
              className="h-12 text-base"
              {...register("amount", { valueAsNumber: true })}
            />
            {errors.amount && <p role="alert" className="text-sm text-destructive">{errors.amount.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="expense-payer">결제한 사람</Label>
            <select
              id="expense-payer"
              className="h-12 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              {...register("payerId")}
            >
              {payers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nickname}
                </option>
              ))}
            </select>
            {errors.payerId && <p role="alert" className="text-sm text-destructive">{errors.payerId.message}</p>}
          </div>
          <button
            type="submit"
            className="h-14 w-full rounded-2xl bg-brand text-base font-bold text-brand-foreground active:scale-[0.99]"
          >
            추가하기
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
