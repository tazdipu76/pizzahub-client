"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, CATEGORIES, type MenuItem } from "@/lib/api";
import { prepareImageForUpload } from "@/lib/upload-imgbb";

export default function VendorMenuForm({ item }: { item?: MenuItem }) {
  const router = useRouter();
  const editing = Boolean(item);
  const [itemName, setItemName] = useState(item?.itemName || "");
  const [category, setCategory] = useState(item?.category || CATEGORIES[0]);
  const [description, setDescription] = useState(item?.description || "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [location, setLocation] = useState(item?.location || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(item?.images?.[0] || "");
  const [saving, setSaving] = useState(false);

  const onImage = (file: File | null) => {
    setImageFile(file);
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : item?.images?.[0] || "");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing && item) {
        await apiFetch(`/api/vendor/menu/${item._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            itemName,
            category,
            description,
            price: Number(price),
            location,
          }),
        });
        toast.success(
          "Menu item updated — awaiting admin re-approval if details changed.",
        );
      } else {
        if (!imageFile) {
          toast.error("A menu item image is required.");
          setSaving(false);
          return;
        }
        const form = new FormData();
        form.append("itemName", itemName);
        form.append("category", category);
        form.append("description", description);
        form.append("price", price);
        form.append("location", location);
        form.append("image", await prepareImageForUpload(imageFile));
        await apiFetch("/api/vendor/menu", { method: "POST", body: form });
        toast.success(
          "Menu item submitted — it will appear once an admin approves it.",
        );
      }
      router.push("/dashboard/vendor");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to save menu item",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="max-w-2xl space-y-4 rounded-2xl border bg-card p-4 sm:p-6 shadow-sm"
    >
      <div className="space-y-1.5">
        <Label htmlFor="itemName">Item Name</Label>
        <Input
          id="itemName"
          required
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="e.g. Margherita Blast"
          className="w-full"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 w-full rounded-md border bg-background px-3 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Ingredients, size, what makes it special…"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="price">Price ($)</Label>
          <Input
            id="price"
            required
            type="number"
            min="0.01"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="location">Location (area / city)</Label>
          <Input
            id="location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full"
            placeholder="e.g. Dhaka"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="image">
          {editing
            ? "New Image (optional — image uploads on add only)"
            : "Item Image (required)"}
        </Label>
       {!editing && (
  <Input
    id="image"
    type="file"
    accept="image/jpeg,image/png,image/webp,image/gif"
    required={!editing}
    onChange={(e) => onImage(e.target.files?.[0] ?? null)}
    className="h-auto w-full min-w-0 cursor-pointer py-1.5 text-xs sm:text-sm text-muted-foreground overflow-hidden text-ellipsis whitespace-nowrap file:mr-2 sm:file:mr-4 file:px-3 sm:file:px-4 file:py-1.5 sm:file:py-2 file:rounded-full file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 file:cursor-pointer"
  />
)}
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Menu item preview"
            className="mt-2 aspect-[16/9] w-full max-w-sm rounded-xl object-cover mx-auto sm:mx-0"
          />
        )}
        <p className="text-xs text-muted-foreground">
          JPG, PNG, WebP or GIF up to 5MB. Uploaded securely via ImgBB through
          our server.
        </p>
      </div>
      <Button type="submit" disabled={saving} className="w-full sm:w-auto">
        {saving ? "Saving…" : editing ? "Save Changes" : "Submit for Approval"}
      </Button>
    </form>
  );
}
