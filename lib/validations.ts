import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z
  .object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Enter a valid email"),
    location: z.string().optional(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const bookSchema = z.object({
  title: z.string().min(1, "Title is required"),
  author: z.string().min(1, "Author is required"),
  edition: z.string().optional(),
  subject: z.string().optional(),
  description: z.string().optional(),
  condition: z.enum(["Like New", "Good", "Fair", "Worn"]),
  exchangeType: z.enum(["Cash", "Swap", "Both", "Free"]),
  price: z
    .number({ message: "Price must be a number" })
    .min(0, "Price cannot be negative"),
  location: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type BookInput = z.infer<typeof bookSchema>;
