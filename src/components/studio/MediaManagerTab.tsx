"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Upload,
  Trash2,
  Save,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";
import {
  supabase,
  uploadToMediaBucket,
  getErrorMessage,
  SiteMediaRow,
  SiteContentData,
  GalleryOverrideItem,
  NccOverrideItem,
} from "@/lib/supabase";

const GALLERY_CATEGORIES = ["Campus", "Classrooms", "NCC", "Sports", "Events"];

export function MediaManagerTab() {
  const [items, setItems] = useState<SiteMediaRow[]>([]);
  const [galleryItems, setGalleryItems] = useState<GalleryOverrideItem[]>([]);
  const [nccItems, setNccItems] = useState<NccOverrideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingDefaults, setSavingDefaults] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Upload form
  const [section, setSection] = useState<"gallery" | "ncc">("gallery");
  const [category, setCategory] = useState("Campus");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");

  // Inline edit state for uploaded site_media
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCaption, setEditCaption] = useState("");

  // Inline edit state for existing gallery_items
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [gTitle, setGTitle] = useState("");
  const [gCategory, setGCategory] = useState("Campus");
  const [gCaption, setGCaption] = useState("");

  // Inline edit state for existing ncc_items
  const [editingNccNum, setEditingNccNum] = useState<string | null>(null);
  const [nTitle, setNTitle] = useState("");
  const [nText, setNText] = useState("");

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const [mediaRes, contentRes] = await Promise.all([
        supabase
          .from("site_media")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("site_content").select("*").eq("id", "main").maybeSingle(),
      ]);

      if (mediaRes.error) throw mediaRes.error;
      setItems((mediaRes.data as SiteMediaRow[]) || []);

      const content = (contentRes.data as SiteContentData | null) || null;
      if (content && Array.isArray(content.gallery_items)) {
        setGalleryItems(content.gallery_items);
      } else {
        setGalleryItems(
          siteConfig.gallery.photos.map((p) => ({
            id: p.id,
            src: p.src,
            title: p.title,
            category: p.category,
            caption: p.caption || "",
            aspect: p.aspect,
          }))
        );
      }

      if (content && Array.isArray(content.ncc_items)) {
        setNccItems(content.ncc_items);
      } else {
        setNccItems(siteConfig.ncc.benefits);
      }
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Could not load media."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const persistOverrides = async (
    nextGallery: GalleryOverrideItem[],
    nextNcc: NccOverrideItem[],
    message: string
  ) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSavingDefaults(true);
    try {
      const { error } = await supabase.from("site_content").upsert(
        {
          id: "main",
          gallery_items: nextGallery,
          ncc_items: nextNcc,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );
      if (error) throw error;
      setGalleryItems(nextGallery);
      setNccItems(nextNcc);
      setSuccessMsg(message);
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to save media changes."));
    } finally {
      setSavingDefaults(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setUploading(true);
    try {
      const publicUrl = await uploadToMediaBucket(file, section);
      const baseRow: Record<string, string> = {
        section,
        category: section === "gallery" ? category : "NCC",
        title: title.trim() || file.name.replace(/\.[^/.]+$/, ""),
        image_url: publicUrl,
      };
      const captionVal = caption.trim();
      const withCaption: Record<string, string> = captionVal
        ? { ...baseRow, caption: captionVal }
        : baseRow;
      let { error } = await supabase.from("site_media").insert(withCaption);
      if (error && error.message?.toLowerCase().includes("caption")) {
        const retry = await supabase.from("site_media").insert(baseRow);
        error = retry.error;
      }
      if (error) throw error;
      setTitle("");
      setCaption("");
      setSuccessMsg("Photo uploaded and published!");
      setTimeout(() => setSuccessMsg(null), 3500);
      await loadMedia();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Photo upload failed."));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveEdit = async (id: string) => {
    setErrorMsg(null);
    try {
      let { error } = await supabase
        .from("site_media")
        .update({
          title: editTitle.trim(),
          caption: editCaption.trim() || null,
        })
        .eq("id", id);
      if (error && error.message?.toLowerCase().includes("caption")) {
        const retry = await supabase
          .from("site_media")
          .update({ title: editTitle.trim() })
          .eq("id", id);
        error = retry.error;
      }
      if (error) throw error;
      setEditingId(null);
      await loadMedia();
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to update photo."));
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    const { error } = await supabase.from("site_media").delete().eq("id", id);
    if (error) {
      setErrorMsg(getErrorMessage(error, "Failed to delete photo."));
      return;
    }
    await loadMedia();
  };

  const handleReplaceGalleryPhoto = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSavingDefaults(true);
    try {
      const url = await uploadToMediaBucket(file, "gallery");
      const next = galleryItems.map((g) => (g.id === id ? { ...g, src: url } : g));
      await persistOverrides(next, nccItems, "Gallery photo replaced!");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Could not replace gallery photo."));
      setSavingDefaults(false);
    } finally {
      e.target.value = "";
    }
  };

  const handleReplaceNccPhoto = async (
    num: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSavingDefaults(true);
    try {
      const url = await uploadToMediaBucket(file, "ncc");
      const next = nccItems.map((n) => (n.num === num ? { ...n, img: url } : n));
      await persistOverrides(galleryItems, next, "NCC photo replaced!");
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Could not replace NCC photo."));
      setSavingDefaults(false);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Upload New Photo Box */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#ED6A5A]" />
          <h2 className="font-heading text-lg font-bold text-[#011638]">
            Upload New Gallery or NCC Photo
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#4A5B75]">
          Large phone photos (&gt;1.5 MB) are automatically optimized before uploading to <code>nissi-media</code> (bucket max 50 MB).
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={section}
            onChange={(e) => setSection(e.target.value as "gallery" | "ncc")}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          >
            <option value="gallery">Gallery Section</option>
            <option value="ncc">NCC Section</option>
          </select>

          {section === "gallery" && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            >
              {GALLERY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Photo title"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption / short description"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />

          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#011638] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#042A5E]">
            <Upload className="h-4 w-4 text-[#00A5CF]" />
            <span>{uploading ? "Uploading..." : "Select & Upload"}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Uploaded Media (site_media) */}
      <div className="glass-light rounded-3xl p-6">
        <h3 className="font-heading text-base font-bold text-[#011638]">
          Newly Uploaded Photos ({items.length})
        </h3>
        {loading ? (
          <p className="mt-4 text-xs text-[#4A5B75]">Loading photos...</p>
        ) : items.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#00A5CF]/25 bg-white p-5 text-center text-xs text-[#4A5B75]">
            No extra photos uploaded yet. You can upload new ones above or edit/delete the existing photos below.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#00A5CF]/30 bg-white"
              >
                <div className="aspect-video w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <span className="rounded-full bg-[#00A5CF]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#011638]">
                    {item.section} {item.category ? `• ${item.category}` : ""}
                  </span>

                  {editingId === item.id ? (
                    <div className="mt-2 space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#011638] px-3 py-1 text-xs font-semibold text-white"
                        >
                          <Save className="h-3 w-3" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-full border px-3 py-1 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h4 className="mt-2 text-sm font-bold text-[#011638]">
                        {item.title}
                      </h4>
                      {item.caption && (
                        <p className="mt-1 text-xs text-[#4A5B75]">{item.caption}</p>
                      )}
                      <div className="mt-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(item.id);
                            setEditTitle(item.title);
                            setEditCaption(item.caption || "");
                          }}
                          className="text-xs font-semibold text-[#00A5CF] hover:underline"
                        >
                          Edit Caption
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Existing Gallery Photos Manager */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-bold text-[#011638]">
              Current Gallery Photos ({galleryItems.length})
            </h3>
            <p className="text-xs text-[#4A5B75]">
              Edit details, replace photos, or delete any existing gallery photo.
            </p>
          </div>
          <button
            type="button"
            disabled={savingDefaults}
            onClick={() =>
              persistOverrides(
                siteConfig.gallery.photos.map((p) => ({
                  id: p.id,
                  src: p.src,
                  title: p.title,
                  category: p.category,
                  caption: p.caption || "",
                  aspect: p.aspect,
                })),
                nccItems,
                "Restored default gallery photos!"
              )
            }
            className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
          >
            <RotateCcw className="h-3 w-3" />
            Restore Defaults
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {galleryItems.map((g) => (
            <div
              key={g.id}
              className="overflow-hidden rounded-2xl border border-[#00A5CF]/30 bg-white"
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-100">
                <img
                  src={g.src}
                  alt={g.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                {editingGalleryId === g.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={gTitle}
                      onChange={(e) => setGTitle(e.target.value)}
                      className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1 text-xs"
                    />
                    <select
                      value={gCategory}
                      onChange={(e) => setGCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#00A5CF]/35 px-2 py-1 text-xs"
                    >
                      {GALLERY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={2}
                      value={gCaption}
                      onChange={(e) => setGCaption(e.target.value)}
                      className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={savingDefaults}
                        onClick={() => {
                          const next = galleryItems.map((item) =>
                            item.id === g.id
                              ? {
                                  ...item,
                                  title: gTitle.trim() || item.title,
                                  category: gCategory,
                                  caption: gCaption.trim(),
                                }
                              : item
                          );
                          setEditingGalleryId(null);
                          void persistOverrides(next, nccItems, "Gallery item updated!");
                        }}
                        className="rounded-full bg-[#011638] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingGalleryId(null)}
                        className="rounded-full border px-3 py-1 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="rounded-full bg-[#00A5CF]/15 px-2 py-0.5 text-[10px] font-bold text-[#011638]">
                      {g.category}
                    </span>
                    <h4 className="mt-1.5 text-xs font-bold text-[#011638]">
                      {g.title}
                    </h4>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#4A5B75]">
                      {g.caption}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGalleryId(g.id);
                          setGTitle(g.title);
                          setGCategory(g.category);
                          setGCaption(g.caption);
                        }}
                        className="text-[11px] font-semibold text-[#00A5CF] hover:underline"
                      >
                        Edit
                      </button>
                      <label className="cursor-pointer text-[11px] font-semibold text-[#011638] hover:underline">
                        Replace Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleReplaceGalleryPhoto(g.id, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = galleryItems.filter((item) => item.id !== g.id);
                          void persistOverrides(next, nccItems, "Gallery photo deleted!");
                        }}
                        className="ml-auto text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Existing NCC Cards Manager */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-bold text-[#011638]">
              Current 12-Point NCC Cards ({nccItems.length})
            </h3>
            <p className="text-xs text-[#4A5B75]">
              Edit titles/descriptions, replace photos, or delete any NCC card.
            </p>
          </div>
          <button
            type="button"
            disabled={savingDefaults}
            onClick={() =>
              persistOverrides(
                galleryItems,
                siteConfig.ncc.benefits,
                "Restored default NCC cards!"
              )
            }
            className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
          >
            <RotateCcw className="h-3 w-3" />
            Restore Defaults
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {nccItems.map((n) => (
            <div
              key={n.num}
              className="overflow-hidden rounded-2xl border border-[#00A5CF]/30 bg-white"
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-100">
                <img
                  src={n.img}
                  alt={n.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3.5">
                {editingNccNum === n.num ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={nTitle}
                      onChange={(e) => setNTitle(e.target.value)}
                      className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={nText}
                      onChange={(e) => setNText(e.target.value)}
                      className="w-full rounded-lg border border-[#00A5CF]/35 px-2.5 py-1 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={savingDefaults}
                        onClick={() => {
                          const next = nccItems.map((item) =>
                            item.num === n.num
                              ? {
                                  ...item,
                                  title: nTitle.trim() || item.title,
                                  text: nText.trim(),
                                }
                              : item
                          );
                          setEditingNccNum(null);
                          void persistOverrides(galleryItems, next, "NCC card updated!");
                        }}
                        className="rounded-full bg-[#011638] px-3 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNccNum(null)}
                        className="rounded-full border px-3 py-1 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="rounded-full bg-[#011638] px-2 py-0.5 text-[10px] font-bold text-white">
                      {n.num}
                    </span>
                    <h4 className="mt-1.5 text-xs font-bold text-[#011638]">
                      {n.title}
                    </h4>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#4A5B75]">
                      {n.text}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNccNum(n.num);
                          setNTitle(n.title);
                          setNText(n.text);
                        }}
                        className="text-[11px] font-semibold text-[#00A5CF] hover:underline"
                      >
                        Edit
                      </button>
                      <label className="cursor-pointer text-[11px] font-semibold text-[#011638] hover:underline">
                        Replace Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleReplaceNccPhoto(n.num, e)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const next = nccItems.filter((item) => item.num !== n.num);
                          void persistOverrides(galleryItems, next, "NCC card deleted!");
                        }}
                        className="ml-auto text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
