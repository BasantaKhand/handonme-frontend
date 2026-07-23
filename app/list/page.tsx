"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { getToken } from "@/lib/api";
import { createBook, updateBook, getBookById } from "@/lib/bookApi";
import { bookSchema, type BookInput } from "@/lib/validations";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import InfoTooltip from "@/components/ui/Tooltip";
import { cn } from "@/lib/utils";
import type { BookCondition, ExchangeType } from "@/types";

const DESCRIPTION_MAX = 500;

const conditions: { value: BookCondition; label: string }[] = [
  { value: "Like New", label: "📗 Like New" },
  { value: "Good", label: "📘 Good" },
  { value: "Fair", label: "📙 Fair" },
  { value: "Worn", label: "📕 Worn" },
];

const exchangeTypes: { value: ExchangeType; label: string }[] = [
  { value: "Cash", label: "💵 Cash" },
  { value: "Swap", label: "🔄 Swap" },
  { value: "Both", label: "💵🔄 Cash + Swap" },
  { value: "Free", label: "🎁 Free" },
];

const tips = [
  { icon: "📸", title: "Good Photos = Faster Sale", desc: "Clear photos of front, back, and inside pages build trust and get 3x more responses." },
  { icon: "✅", title: "Be Accurate About Condition", desc: "Honest condition descriptions lead to better reviews and fewer disputes." },
  { icon: "💰", title: "Price Competitively", desc: "We show you nearby price ranges. Staying within range gets faster responses." },
  { icon: "🔄", title: "Enable Swap", desc: "Listings that allow swaps receive 40% more inquiries." },
];

function ListBookForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const [photos, setPhotos] = useState<File[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(bookSchema),
    defaultValues: { condition: "Good", exchangeType: "Cash", price: 0 },
  });

  const condition = watch("condition");
  const exchangeType = watch("exchangeType");
  const title = watch("title");
  const author = watch("author");
  const price = watch("price");
  const description = watch("description") ?? "";

  // Simulate a brief processing step so selecting photos gives visible feedback.
  const handlePhotoSelect = (files: FileList | null) => {
    const picked = Array.from(files ?? []).slice(0, 5);
    if (!picked.length) return;
    setUploadingPhotos(true);
    setTimeout(() => {
      setPhotos(picked);
      setUploadingPhotos(false);
    }, 700);
  };

  // Progress reflects what the user has actually filled in (any order).
  const stepStatus = [
    { label: "📸 Photos", done: photos.length >= 1 },
    { label: "📝 Book Details", done: Boolean(title?.trim() && author?.trim()) },
    { label: "💰 Pricing", done: exchangeType === "Free" || Number(price) > 0 },
  ];
  const allDone = stepStatus.every((s) => s.done);
  const steps = [...stepStatus, { label: "👁 Review", done: allDone }];
  const currentIndex = steps.findIndex((s) => !s.done);

  // Gate the Publish button on the required fields only (title, author, valid
  // pricing). Photos are recommended but optional, so we don't block on them.
  const canPublish =
    Boolean(title?.trim() && author?.trim()) &&
    (exchangeType === "Free" || Number(price) > 0);

  // Require auth up front (also guards direct visits to /list?edit=...).
  // No toast here — the login page is where we send them, which is self-explanatory.
  useEffect(() => {
    if (!getToken()) router.replace("/login");
  }, [router]);

  // In edit mode, load the existing listing and prefill the form.
  useEffect(() => {
    if (!editId) return;
    (async () => {
      try {
        const book = await getBookById(editId);
        reset({
          title: book.title,
          author: book.author,
          edition: book.edition ?? "",
          subject: book.subject ?? "",
          description: book.description ?? "",
          condition: book.condition,
          exchangeType: book.exchangeType,
          price: book.price ?? 0,
          location: book.location ?? "",
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not load the listing"
        );
      }
    })();
  }, [editId, reset]);

  const onSubmit = async (values: BookInput) => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) =>
        formData.append(key, String(val ?? ""))
      );
      photos.forEach((file) => formData.append("photos", file));

      if (editId) {
        await updateBook(editId, formData);
        toast.success("Listing updated!");
      } else {
        await createBook(formData);
        toast.success("Your book is now listed!");
      }
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the book");
    }
  };

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-12">
      <h1 className="font-display text-3xl font-extrabold text-dark">
        {editId ? "Edit Listing" : "List a Book"}
      </h1>
      <p className="mb-7 mt-1 text-sm text-muted">
        {editId
          ? "Update your listing details below"
          : "Complete all steps to publish your listing"}
      </p>

      {/* Progress steps — reflect what has actually been filled in. */}
      <div className="mb-9 flex">
        {steps.map((s, i) => {
          const isCurrent = i === currentIndex;
          return (
            <div
              key={s.label}
              className={cn(
                "flex-1 border-b-[3px] px-5 py-3 text-center text-[13px] font-semibold",
                s.done
                  ? "border-forest text-forest"
                  : isCurrent
                    ? "border-forest bg-mint text-forest"
                    : "border-mint-dark text-muted"
              )}
            >
              {s.done ? `✓ ${s.label.replace(/^\S+\s/, "")}` : s.label}
            </div>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-10 md:grid-cols-[1fr_340px]"
      >
        <div className="space-y-5">
          {/* Photos */}
          <div className="rounded-[14px] border border-mint-dark bg-white p-7 shadow-card">
            <div className="font-display mb-4 text-[17px] font-bold text-dark">
              📸 Book Photos
            </div>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-mint-dark p-12 text-center transition-colors hover:border-forest hover:bg-mint">
              {uploadingPhotos ? (
                <>
                  <span className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-forest border-t-transparent" />
                  <div className="font-semibold text-forest">Uploading photos…</div>
                </>
              ) : (
                <>
                  <div className="mb-3 text-5xl">📷</div>
                  <div className="font-semibold text-dark">
                    {photos.length ? `${photos.length} photo(s) selected` : "Upload Photos of the Book"}
                  </div>
                  <div className="mt-1 text-[13px] text-muted">
                    Minimum 2 photos recommended · Front cover + inside pages
                  </div>
                  <span className="mt-4 rounded-full border-2 border-forest px-[18px] py-[9px] text-[13px] font-semibold text-forest">
                    Choose Photos
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handlePhotoSelect(e.target.files)}
              />
            </label>
          </div>

          {/* Details */}
          <div className="rounded-[14px] border border-mint-dark bg-white p-7 shadow-card">
            <div className="font-display mb-5 text-[17px] font-bold text-dark">
              📖 Book Details
            </div>

            <div className="mb-5">
              <Input
                label="Book Title *"
                placeholder="e.g. Engineering Mathematics"
                error={errors.title?.message}
                {...register("title")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Author *" placeholder="e.g. S.S. Sabharwal" error={errors.author?.message} {...register("author")} />
              <Input label="Edition" placeholder="e.g. 3rd Edition" {...register("edition")} />
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-semibold text-mid">Subject</label>
              <select
                className="w-full rounded-[10px] border-[1.5px] border-mint-dark bg-white px-4 py-3 text-sm text-dark focus:border-forest focus:outline-none"
                {...register("subject")}
              >
                {["Engineering", "Science", "Commerce", "Computer Science", "Arts & Humanities", "Other"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Condition buttons */}
            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-mid">
                Condition *
                <InfoTooltip text="Like New: barely used, no marks. Good: minor wear. Fair: readable with notes/highlights. Worn: heavy wear but usable." />
              </label>
              <div className="flex flex-wrap gap-2.5">
                {conditions.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setValue("condition", c.value)}
                    className={cn(
                      "flex-1 whitespace-nowrap rounded-[10px] border-2 px-3 py-3 text-center text-sm transition-all",
                      condition === c.value
                        ? "border-forest bg-mint text-forest"
                        : "border-mint-dark bg-white text-mid hover:border-forest"
                    )}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="mt-4">
              <Input
                label="Your Price (Rs.)"
                type="number"
                min={0}
                error={errors.price?.message}
                {...register("price", { valueAsNumber: true })}
              />
              <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-mint px-3.5 py-2.5 text-[13px] text-forest">
                💡 Similar books nearby are priced Rs. 300–500. Keep it competitive!
              </div>
            </div>

            {/* Exchange type buttons */}
            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-mid">
                Exchange Type
                <InfoTooltip text="Cash: sell for money. Swap: trade for another book. Cash + Swap: accept either. Free: give it away at no cost." />
              </label>
              <div className="flex flex-wrap gap-2.5">
                {exchangeTypes.map((e) => (
                  <button
                    key={e.value}
                    type="button"
                    onClick={() => setValue("exchangeType", e.value)}
                    className={cn(
                      "flex-1 whitespace-nowrap rounded-[10px] border-2 px-3 py-3 text-center text-sm transition-all",
                      exchangeType === e.value
                        ? "border-forest bg-mint text-forest"
                        : "border-mint-dark bg-white text-mid hover:border-forest"
                    )}
                  >
                    {e.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-semibold text-mid">
                Description (optional)
              </label>
              <textarea
                rows={3}
                maxLength={DESCRIPTION_MAX}
                placeholder="Describe the book's condition, any notes inside, or what you'd swap for..."
                className="w-full rounded-[10px] border-[1.5px] border-mint-dark bg-white px-4 py-3 text-sm text-dark placeholder:text-muted focus:border-forest focus:outline-none"
                {...register("description")}
              />
              <div
                className={cn(
                  "mt-1 text-right text-xs",
                  description.length >= DESCRIPTION_MAX ? "text-warn" : "text-muted"
                )}
              >
                {description.length}/{DESCRIPTION_MAX}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>
              ← Back
            </Button>
            <Button
              type="submit"
              className="flex-[2]"
              isLoading={isSubmitting}
              disabled={!editId && !canPublish}
            >
              {editId ? "Save Changes 💾" : "Publish Listing 🚀"}
            </Button>
          </div>
        </div>

        {/* Tips sidebar */}
        <aside>
          <div className="rounded-[14px] border border-mint-dark bg-white p-6 md:sticky md:top-[84px]">
            <div className="font-display mb-4 text-base font-bold text-dark">💡 Listing Tips</div>
            {tips.map((t) => (
              <div key={t.title} className="mb-4 flex gap-2.5">
                <div className="mt-0.5 shrink-0 text-xl">{t.icon}</div>
                <div>
                  <div className="mb-0.5 text-[13px] font-semibold text-dark">{t.title}</div>
                  <div className="text-xs text-muted">{t.desc}</div>
                </div>
              </div>
            ))}
            <div className="mt-2 rounded-[10px] bg-mint p-3.5">
              <div className="text-xs font-semibold text-forest">📋 Listing Checklist</div>
              <div className="mt-2 text-xs leading-7 text-mid">
                {photos.length >= 2 ? "✅" : "⬜"} At least 2 photos<br />
                {watch("edition") ? "✅" : "⬜"} Edition specified<br />
                {condition ? "✅" : "⬜"} Condition selected<br />
                {watch("price") ? "✅" : "⬜"} Price entered<br />
                {watch("description") ? "✅" : "⬜"} Description added
              </div>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default function ListBookPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-muted">Loading…</div>}
    >
      <ListBookForm />
    </Suspense>
  );
}
