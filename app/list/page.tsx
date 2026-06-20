"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Upload } from "lucide-react";
import api from "@/lib/api";
import { bookSchema, type BookInput } from "@/lib/validations";
import Card, { CardBody } from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const conditions = ["Like New", "Good", "Fair", "Worn"] as const;
const exchangeTypes = ["Cash", "Swap", "Both", "Free"] as const;

export default function ListBookPage() {
  const router = useRouter();
  const [photos, setPhotos] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookInput>({
    resolver: zodResolver(bookSchema),
    defaultValues: { condition: "Good", exchangeType: "Cash", price: 0 },
  });

  const onSubmit = async (values: BookInput) => {
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([key, val]) => {
        formData.append(key, String(val ?? ""));
      });
      photos.forEach((file) => formData.append("photos", file));

      await api.post("/books", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Your book is now listed!");
      router.push("/dashboard");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not list the book"
      );
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-dark">List a book</h1>
      <p className="mt-1 text-sm text-muted">
        Share the details and let a new reader find it.
      </p>

      <Card className="mt-6">
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Title"
              placeholder="The Pragmatic Programmer"
              error={errors.title?.message}
              {...register("title")}
            />
            <Input
              label="Author"
              placeholder="Andrew Hunt"
              error={errors.author?.message}
              {...register("author")}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Edition (optional)"
                placeholder="2nd Edition"
                {...register("edition")}
              />
              <Input
                label="Subject (optional)"
                placeholder="Software Engineering"
                {...register("subject")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-mid">
                  Condition
                </label>
                <select
                  className="w-full rounded-xl border border-mint-dark bg-white px-4 py-2.5 text-sm text-dark focus:outline-none focus:ring-2 focus:ring-forest/40"
                  {...register("condition")}
                >
                  {conditions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-mid">
                  Exchange type
                </label>
                <select
                  className="w-full rounded-xl border border-mint-dark bg-white px-4 py-2.5 text-sm text-dark focus:outline-none focus:ring-2 focus:ring-forest/40"
                  {...register("exchangeType")}
                >
                  {exchangeTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Price (Rs.)"
                type="number"
                min={0}
                error={errors.price?.message}
                {...register("price", { valueAsNumber: true })}
              />
              <Input
                label="Location (optional)"
                placeholder="Kathmandu"
                {...register("location")}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-mid">
                Description (optional)
              </label>
              <textarea
                rows={4}
                placeholder="Notes on wear, highlights, or why you're passing it on."
                className="w-full rounded-xl border border-mint-dark bg-white px-4 py-2.5 text-sm text-dark placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/40"
                {...register("description")}
              />
            </div>

            {/* Photo upload */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-mid">
                Photos (up to 5)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-mint-dark bg-mint/40 px-4 py-8 text-sm text-muted hover:bg-mint">
                <Upload size={22} className="text-forest" />
                {photos.length
                  ? `${photos.length} photo(s) selected`
                  : "Click to upload photos"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) =>
                    setPhotos(Array.from(e.target.files ?? []).slice(0, 5))
                  }
                />
              </label>
            </div>

            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Publish listing
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
