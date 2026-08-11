"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const usernameSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Please enter your GitHub username.")
    .regex(
      /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/,
      "Enter a valid GitHub username.",
    )
    .max(39, "GitHub usernames can be at most 39 characters."),
});

type UsernameFormData = z.infer<typeof usernameSchema>;

export default function UsernameForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UsernameFormData>({
    resolver: zodResolver(usernameSchema),
    defaultValues: {
      username: "",
    },
  });

  const onSubmit = (data: UsernameFormData) => {
    const username = data.username.trim();

    router.push(`/generator?username=${encodeURIComponent(username)}`);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
      noValidate
    >
      <div className="flex-1">
        <label htmlFor="github-username" className="sr-only">
          GitHub username
        </label>

        <input
          id="github-username"
          type="text"
          autoComplete="username"
          placeholder="Enter your GitHub username"
          aria-invalid={errors.username ? "true" : "false"}
          aria-describedby={errors.username ? "username-error" : undefined}
          {...register("username")}
          className="h-11 w-full rounded-md border bg-background px-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        {errors.username && (
          <p
            id="username-error"
            role="alert"
            className="mt-2 text-left text-sm text-destructive"
          >
            {errors.username.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
      >
        {isSubmitting ? "Opening..." : "Generate README →"}
      </button>
    </form>
  );
}