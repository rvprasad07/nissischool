"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Upload, Trash2, Save, Image as ImageIcon } from "lucide-react";
import { supabase, uploadToMediaBucket, SiteMediaRow } from "@/lib/supabase";

const GALLERY_CATEGORIES = ["Campus", "Classrooms", "NCC", "Sports", "Events"];

export function MediaManagerTab() {
  const [items, setItems] = useState<SiteMediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Upload form
  const [section, setSection] = useState<"gallery" | "ncc">("gallery");
  const [category, setCategory] = useState("Campus");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCaption, setEditCaption] = useState("");

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("site_media")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setItems((data as SiteMediaRow[]) || []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not load media.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      const publicUrl = await uploadToMediaBucket(file, section);
      const { error } = await supabase.from("site_media").insert({
        section,
        category: section === "gallery" ? category : "NCC",
        title: title.trim() || file.name.replace(/\.[^/.]+$/, ""),
        caption: caption.trim() || null,
        image_url: publicUrl,
      });
      if (error) throw error;
      setTitle("");
      setCaption("");
      await loadMedia();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveEdit = async (id: string) => {
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from("site_media")
        .update({
          title: editTitle.trim(),
          caption: editCaption.trim() || null,
        })
        .eq("id", id);
      if (error) throw error;
      setEditingId(null);
      await loadMedia();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update photo.");
    }
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    const { error } = await supabase.from("site_media").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    await loadMedia();
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Upload Box */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#ED6A5A]" />
          <h2 className="font-heading text-lg font-bold text-[#011638]">
            Upload Gallery or NCC Photo
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#4A5B75]">
          Photos upload directly to the public <code>nissi-media</code> bucket and appear live on the homepage.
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

      {/* Photo Grid */}
      <div className="glass-light rounded-3xl p-6">
        <h3 className="font-heading text-base font-bold text-[#011638]">
          Uploaded Media ({items.length})
        </h3>
        {loading ? (
          <p className="mt-4 text-xs text-[#4A5B75]">Loading uploaded photos...</p>
        ) : items.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#00A5CF]/25 bg-white p-6 text-center text-xs text-[#4A5B75]">
            No custom photos uploaded yet. Default campus &amp; NCC photos remain visible on the homepage.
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
    </div>
  );
}
