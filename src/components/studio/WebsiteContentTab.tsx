"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";
import {
  supabase,
  uploadToMediaBucket,
  getErrorMessage,
  SiteContentData,
  BrochureItem,
  CustomSectionItem,
  CustomSectionLayout,
} from "@/lib/supabase";

export function WebsiteContentTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Hero & About fields
  const [heroBadge, setHeroBadge] = useState(siteConfig.hero.recognitionLabel);
  const [heroTitlePrefix, setHeroTitlePrefix] = useState(siteConfig.hero.titlePrefix);
  const [heroTitleHighlight, setHeroTitleHighlight] = useState(
    siteConfig.hero.titleHighlight
  );
  const [heroMotto, setHeroMotto] = useState(siteConfig.hero.motto);
  const [heroSubtitle, setHeroSubtitle] = useState(siteConfig.hero.description);

  const [aboutHeading, setAboutHeading] = useState(siteConfig.about.heading);
  const [aboutSubheading, setAboutSubheading] = useState(siteConfig.about.subheading);
  const [correspondentName, setCorrespondentName] = useState(
    siteConfig.about.correspondent.name
  );
  const [correspondentImage, setCorrespondentImage] = useState(
    siteConfig.about.correspondent.image
  );
  const [correspondentBio, setCorrespondentBio] = useState(
    siteConfig.about.correspondent.paragraphs.join("\n\n")
  );
  const [headmistressName, setHeadmistressName] = useState(
    siteConfig.about.headmistress.name
  );
  const [headmistressImage, setHeadmistressImage] = useState(
    siteConfig.about.headmistress.image
  );
  const [headmistressBio, setHeadmistressBio] = useState(
    siteConfig.about.headmistress.paragraphs.join("\n\n")
  );
  const [leadershipUploading, setLeadershipUploading] = useState<
    "correspondent" | "headmistress" | null
  >(null);

  // Brochures / Invitations
  const [brochures, setBrochures] = useState<BrochureItem[]>([]);
  const [bTitle, setBTitle] = useState("");
  const [bSubtitle, setBSubtitle] = useState("");
  const [bCta, setBCta] = useState("View Brochure");
  const [bUploading, setBUploading] = useState(false);

  // Custom Sections
  const [customSections, setCustomSections] = useState<CustomSectionItem[]>([]);
  const [secLayout, setSecLayout] = useState<CustomSectionLayout>("Announcement Banner");
  const [secTitle, setSecTitle] = useState("");
  const [secSubheading, setSecSubheading] = useState("");
  const [secBody, setSecBody] = useState("");
  const [secImageUrl, setSecImageUrl] = useState("");
  const [secUploading, setSecUploading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("site_content")
          .select("*")
          .eq("id", "main")
          .maybeSingle();

        if (!error && data) {
          const row = data as SiteContentData;
          if (row.hero_badge !== undefined) setHeroBadge(row.hero_badge);
          if (row.hero_title_prefix !== undefined)
            setHeroTitlePrefix(row.hero_title_prefix);
          if (row.hero_title_highlight !== undefined)
            setHeroTitleHighlight(row.hero_title_highlight);
          if (row.hero_motto !== undefined) setHeroMotto(row.hero_motto);
          if (row.hero_subtitle !== undefined) setHeroSubtitle(row.hero_subtitle);
          if (row.about_heading !== undefined) setAboutHeading(row.about_heading);
          if (row.about_subheading !== undefined)
            setAboutSubheading(row.about_subheading);
          if (row.correspondent_name !== undefined)
            setCorrespondentName(row.correspondent_name);
          if (row.correspondent_image !== undefined)
            setCorrespondentImage(row.correspondent_image);
          if (Array.isArray(row.correspondent_bio)) {
            setCorrespondentBio(row.correspondent_bio.join("\n\n"));
          }
          if (row.headmistress_name !== undefined)
            setHeadmistressName(row.headmistress_name);
          if (row.headmistress_image !== undefined)
            setHeadmistressImage(row.headmistress_image);
          if (Array.isArray(row.headmistress_bio)) {
            setHeadmistressBio(row.headmistress_bio.join("\n\n"));
          }
          if (Array.isArray(row.brochures)) setBrochures(row.brochures);
          if (Array.isArray(row.custom_sections)) {
            setCustomSections(
              [...row.custom_sections].sort((a, b) => a.order - b.order)
            );
          }
        }
      } catch {
        // Use siteConfig fallback
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const handleBrochureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setBUploading(true);
    try {
      const publicUrl = await uploadToMediaBucket(file, "brochures");
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      const newItem: BrochureItem = {
        id: `bro-${Date.now()}`,
        title: bTitle.trim() || file.name.replace(/\.[^/.]+$/, ""),
        subtitle: bSubtitle.trim() || undefined,
        cta_label: bCta.trim() || "View Details",
        file_url: publicUrl,
        file_type: isPdf ? "pdf" : "image",
        active: true,
      };
      setBrochures((prev) => [newItem, ...prev]);
      setBTitle("");
      setBSubtitle("");
      setBCta("View Brochure");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to upload brochure.");
    } finally {
      setBUploading(false);
      e.target.value = "";
    }
  };

  const handleSectionImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setSecUploading(true);
    try {
      const url = await uploadToMediaBucket(file, "custom-sections");
      setSecImageUrl(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setSecUploading(false);
      e.target.value = "";
    }
  };

  const handleAddCustomSection = () => {
    if (!secTitle.trim() || !secBody.trim()) return;
    const next: CustomSectionItem = {
      id: `sec-${Date.now()}`,
      layout: secLayout,
      title: secTitle.trim(),
      subheading: secSubheading.trim() || undefined,
      body: secBody.trim(),
      image_url: secImageUrl || undefined,
      order: customSections.length,
    };
    setCustomSections((prev) => [...prev, next]);
    setSecTitle("");
    setSecSubheading("");
    setSecBody("");
    setSecImageUrl("");
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customSections.length) return;
    const next = [...customSections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setCustomSections(next.map((s, i) => ({ ...s, order: i })));
  };

  const handleLeadershipPhoto = async (
    target: "correspondent" | "headmistress",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setLeadershipUploading(target);
    try {
      const url = await uploadToMediaBucket(file, "leadership");
      if (target === "correspondent") setCorrespondentImage(url);
      else setHeadmistressImage(url);
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to upload portrait."));
    } finally {
      setLeadershipUploading(null);
      e.target.value = "";
    }
  };

  const handleSavePublish = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const payload: SiteContentData = {
        id: "main",
        hero_badge: heroBadge.trim(),
        hero_title_prefix: heroTitlePrefix,
        hero_title_highlight: heroTitleHighlight.trim(),
        hero_motto: heroMotto.trim(),
        hero_subtitle: heroSubtitle.trim(),
        about_heading: aboutHeading.trim(),
        about_subheading: aboutSubheading.trim(),
        correspondent_name: correspondentName.trim(),
        correspondent_image: correspondentImage.trim(),
        correspondent_bio: correspondentBio
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        headmistress_name: headmistressName.trim(),
        headmistress_image: headmistressImage.trim(),
        headmistress_bio: headmistressBio
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        brochures,
        custom_sections: customSections.map((s, i) => ({ ...s, order: i })),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("site_content")
        .upsert(payload, { onConflict: "id" });

      if (error) throw error;
      setStatusMsg("Saved & published to live homepage!");
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to save site_content."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="glass-light rounded-2xl p-8 text-center text-sm text-[#4A5B75]">
        Loading website content...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      {/* Hero & About Text */}
      <div className="glass-light rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#011638]">
              Hero &amp; About Content
            </h2>
            <p className="text-xs text-[#4A5B75]">
              Edit public homepage text. Empty fields automatically fall back to defaults.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSavePublish}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#ED6A5A] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#DC5646] disabled:opacity-65"
          >
            <Save className="h-4 w-4" />
            {saving ? "Publishing..." : "Save & Publish"}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Hero Badge Text
            </label>
            <input
              type="text"
              value={heroBadge}
              onChange={(e) => setHeroBadge(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Hero Motto
            </label>
            <input
              type="text"
              value={heroMotto}
              onChange={(e) => setHeroMotto(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Hero Title Prefix
            </label>
            <input
              type="text"
              value={heroTitlePrefix}
              onChange={(e) => setHeroTitlePrefix(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Hero Title Highlight (Cyan)
            </label>
            <input
              type="text"
              value={heroTitleHighlight}
              onChange={(e) => setHeroTitleHighlight(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#011638]">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              About Section Heading
            </label>
            <input
              type="text"
              value={aboutHeading}
              onChange={(e) => setAboutHeading(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              About Section Subheading
            </label>
            <input
              type="text"
              value={aboutSubheading}
              onChange={(e) => setAboutSubheading(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Correspondent Name
            </label>
            <input
              type="text"
              value={correspondentName}
              onChange={(e) => setCorrespondentName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <div className="mt-2 flex items-center gap-3">
              <label className="cursor-pointer rounded-full border border-[#00A5CF]/40 bg-white px-3 py-1 text-xs font-semibold text-[#011638]">
                {leadershipUploading === "correspondent"
                  ? "Uploading..."
                  : "Replace Portrait"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLeadershipPhoto("correspondent", e)}
                  className="hidden"
                />
              </label>
              {correspondentImage && (
                <button
                  type="button"
                  onClick={() => setCorrespondentImage("")}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Headmistress Name
            </label>
            <input
              type="text"
              value={headmistressName}
              onChange={(e) => setHeadmistressName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <div className="mt-2 flex items-center gap-3">
              <label className="cursor-pointer rounded-full border border-[#00A5CF]/40 bg-white px-3 py-1 text-xs font-semibold text-[#011638]">
                {leadershipUploading === "headmistress"
                  ? "Uploading..."
                  : "Replace Portrait"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleLeadershipPhoto("headmistress", e)}
                  className="hidden"
                />
              </label>
              {headmistressImage && (
                <button
                  type="button"
                  onClick={() => setHeadmistressImage("")}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Correspondent Bio (clear text to hide, blank line = new paragraph)
            </label>
            <textarea
              rows={4}
              value={correspondentBio}
              onChange={(e) => setCorrespondentBio(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#011638]">
              Headmistress Bio (separate paragraphs with blank line)
            </label>
            <textarea
              rows={4}
              value={headmistressBio}
              onChange={(e) => setHeadmistressBio(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
          </div>
        </div>
      </div>

      {/* Hero Brochures / Invitations Manager */}
      <div className="glass-light rounded-3xl p-6">
        <h2 className="font-heading text-lg font-bold text-[#011638]">
          Hero Brochures &amp; Event Invitations
        </h2>
        <p className="mt-1 text-xs text-[#4A5B75]">
          Upload an image or PDF brochure (e.g. Admissions Open, Annual Day). Active items appear as interactive glass cards on the Hero.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={bTitle}
            onChange={(e) => setBTitle(e.target.value)}
            placeholder="Brochure title (e.g. Admissions 2026)"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
          <input
            type="text"
            value={bSubtitle}
            onChange={(e) => setBSubtitle(e.target.value)}
            placeholder="Short subtitle (optional)"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
          <input
            type="text"
            value={bCta}
            onChange={(e) => setBCta(e.target.value)}
            placeholder="CTA Label (e.g. View Brochure)"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#011638] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#042A5E]">
            <Upload className="h-4 w-4 text-[#00A5CF]" />
            <span>{bUploading ? "Uploading..." : "Upload Image / PDF"}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleBrochureUpload}
              disabled={bUploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="mt-4 space-y-2.5">
          {brochures.length === 0 ? (
            <p className="rounded-xl border border-[#00A5CF]/25 bg-white p-4 text-xs text-[#4A5B75]">
              No hero brochures or invitations uploaded yet.
            </p>
          ) : (
            brochures.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00A5CF]/30 bg-white px-4 py-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-[#00A5CF]" />
                  <div>
                    <p className="font-bold text-[#011638]">{b.title}</p>
                    <p className="text-[#4A5B75]">
                      CTA: {b.cta_label} •{" "}
                      <a
                        href={b.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#00A5CF] underline"
                      >
                        Preview file
                      </a>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBrochures((prev) =>
                        prev.map((item) =>
                          item.id === b.id ? { ...item, active: !item.active } : item
                        )
                      )
                    }
                    className={`rounded-full px-3 py-1 font-semibold ${
                      b.active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {b.active ? "Active" : "Inactive"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBrochures((prev) => prev.filter((item) => item.id !== b.id))
                    }
                    className="rounded-full bg-rose-50 p-1.5 text-rose-700"
                    aria-label="Delete brochure"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Custom Section Builder */}
      <div className="glass-light rounded-3xl p-6">
        <h2 className="font-heading text-lg font-bold text-[#011638]">
          Custom Homepage Sections
        </h2>
        <p className="mt-1 text-xs text-[#4A5B75]">
          Add, reorder, or remove custom announcement banners, image+text blocks, or notice cards. Remember to click Save &amp; Publish.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          <select
            value={secLayout}
            onChange={(e) => setSecLayout(e.target.value as CustomSectionLayout)}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          >
            <option value="Announcement Banner">Announcement Banner</option>
            <option value="Image + Text">Image + Text</option>
            <option value="Notice Cards">Notice Cards</option>
          </select>
          <input
            type="text"
            value={secTitle}
            onChange={(e) => setSecTitle(e.target.value)}
            placeholder="Section title"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
          <input
            type="text"
            value={secSubheading}
            onChange={(e) => setSecSubheading(e.target.value)}
            placeholder="Subheading / eyebrow (optional)"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#00A5CF]/50 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#011638]">
            <Upload className="h-4 w-4 text-[#00A5CF]" />
            <span>
              {secUploading
                ? "Uploading photo..."
                : secImageUrl
                ? "Photo attached ✓ (replace)"
                : "Optional photo"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleSectionImageUpload}
              disabled={secUploading}
              className="hidden"
            />
          </label>
          <textarea
            rows={2}
            value={secBody}
            onChange={(e) => setSecBody(e.target.value)}
            placeholder="Body text..."
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A] md:col-span-2"
          />
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleAddCustomSection}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4 text-[#ED6A5A]" />
              Add Custom Section
            </button>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {customSections.length === 0 ? (
            <p className="rounded-xl border border-[#00A5CF]/25 bg-white p-4 text-xs text-[#4A5B75]">
              No custom sections added yet.
            </p>
          ) : (
            customSections.map((sec, idx) => (
              <div
                key={sec.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00A5CF]/30 bg-white px-4 py-3 text-xs"
              >
                <div>
                  <span className="rounded-full bg-[#00A5CF]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#011638]">
                    {sec.layout}
                  </span>
                  <p className="mt-1 font-bold text-[#011638]">{sec.title}</p>
                  <p className="line-clamp-1 text-[#4A5B75]">{sec.body}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg border border-[#00A5CF]/30 p-1.5 disabled:opacity-40"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === customSections.length - 1}
                    className="rounded-lg border border-[#00A5CF]/30 p-1.5 disabled:opacity-40"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomSections((prev) =>
                        prev.filter((item) => item.id !== sec.id)
                      )
                    }
                    className="rounded-lg bg-rose-50 p-1.5 text-rose-700"
                    aria-label="Delete section"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSavePublish}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#ED6A5A] px-6 py-3 text-xs font-bold text-white shadow-md hover:bg-[#DC5646] disabled:opacity-65"
        >
          <Save className="h-4 w-4" />
          {saving ? "Publishing..." : "Save & Publish All Changes"}
        </button>
      </div>
    </div>
  );
}
