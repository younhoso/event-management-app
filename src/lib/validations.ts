import { z } from "zod";

// 회원가입 스키마
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "이름은 최소 2자 이상이어야 합니다")
      .max(50, "이름은 최대 50자까지 입력 가능합니다"),
    email: z.string().email("올바른 이메일 형식을 입력해주세요"),
    password: z
      .string()
      .min(8, "비밀번호는 최소 8자 이상이어야 합니다")
      .regex(
        /^(?=.*[a-zA-Z])(?=.*\d)/,
        "비밀번호는 영문자와 숫자를 포함해야 합니다"
      ),
    confirmPassword: z.string(),
    role: z.enum(["user", "admin", "editor"], {
      error: "역할을 선택해주세요",
    }),
    terms: z.boolean().refine((val) => val === true, {
      message: "이용약관에 동의해야 합니다",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "비밀번호가 일치하지 않습니다",
    path: ["confirmPassword"],
  });

// 로그인 스키마
export const loginSchema = z.object({
  email: z.string().email("올바른 이메일 형식을 입력해주세요"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

// 타입 자동 생성
export type RegisterFormData = z.infer<typeof registerSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;

// 모임 생성 스키마
export const eventSchema = z.object({
  title: z
    .string()
    .min(2, "모임 이름은 2자 이상 입력해주세요")
    .max(40, "모임 이름은 40자까지 입력 가능합니다"),
  kind: z.enum(["regular", "oneoff"], { error: "모임 유형을 선택해주세요" }),
  date: z.string().min(1, "날짜를 선택해주세요"),
  startTime: z.string().min(1, "시작 시간을 선택해주세요"),
  endTime: z.string().min(1, "종료 시간을 선택해주세요"),
  location: z.string().min(1, "장소를 입력해주세요").max(60, "장소는 60자까지 입력 가능합니다"),
  capacity: z
    .number({ error: "정원을 숫자로 입력해주세요" })
    .int("정원은 정수여야 합니다")
    .min(2, "정원은 2명 이상이어야 합니다")
    .max(200, "정원은 200명까지 가능합니다"),
  fee: z
    .number({ error: "참가비를 숫자로 입력해주세요" })
    .int()
    .min(0, "참가비는 0원 이상이어야 합니다"),
  description: z.string().max(500, "소개는 500자까지 입력 가능합니다").optional(),
});

export type EventFormData = z.infer<typeof eventSchema>;

// 비용 추가 스키마
export const expenseSchema = z.object({
  title: z.string().min(1, "항목명을 입력해주세요").max(30, "항목명은 30자까지 입력 가능합니다"),
  amount: z
    .number({ error: "금액을 숫자로 입력해주세요" })
    .int("금액은 정수여야 합니다")
    .min(1, "금액은 1원 이상이어야 합니다")
    .max(10_000_000, "금액이 너무 커요"),
  payerId: z.string().min(1, "결제자를 선택해주세요"),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
