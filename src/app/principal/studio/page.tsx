"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, LogOut } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { RubberSegment } from "@/components/ui/RubberSegment";
import {
  supabase,
  getAuthorizedPrincipalProfile,
  ProfileRow,
} from "@/lib/supabase";
import { WebsiteContentTab } from "@/components/studio/WebsiteContentTab";
import { MediaManagerTab } from "@/components/studio/MediaManagerTab";
import { KidsActivityBuilderTab } from "@/components/studio/KidsActivityBuilderTab";
import { SchoolDataEntryTab } from "@/components/studio/SchoolDataEntryTab";

type StudioTab = "website" | "media" | "kids" | "school";

export default function PrincipalStudioPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>("website");

  useEffect(() => {
    let mounted = true;

    const verify = async () => {
      const auth = await getAuthorizedPrincipalProfile();
      if (!mounted) return;
      if (!auth) {
        router.replace("/login");
        return;
      }
      setProfile(auth.profile);
      setAuthChecking(false);
    };

    void verify();

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.replace("/login");
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
        <SiteHeader />
        <main className="mx-auto max-w-7xl px-4 py-16 text-center">
          <p className="text-sm font-semibold text-[#4A5B75]">
            Verifying Principal Studio access...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/principal"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Principal Command Center
            </Link>
            <div className="mt-2 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#00A5CF]" />
              <h1 className="font-heading text-2xl font-bold text-[#011638] sm:text-3xl">
                Edit Website &amp; Kids Studio
              </h1>
            </div>
            <p className="mt-1 text-sm text-[#4A5B75]">
              Zero-code CMS &amp; Kids Zone Builder • Signed in as{" "}
              <strong className="text-[#011638]">
                {profile?.full_name || profile?.username || profile?.role}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              target="_blank"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638] hover:border-[#ED6A5A]"
            >
              Preview Live Site
            </Link>
            <Link
              href="/kids"
              target="_blank"
              className="rounded-full border border-[#38BDF8]/50 bg-[#F0F9FF] px-4 py-2 text-xs font-semibold text-[#0369A1]"
            >
              Preview Kids Zone
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* 4-Tab RubberSegment Switcher */}
        <div className="mt-6 border-b border-[#00A5CF]/30 pb-4">
          <RubberSegment
            value={activeTab}
            onChange={(val) => setActiveTab(val as StudioTab)}
            options={[
              { value: "website", label: "Website & Brochures" },
              { value: "media", label: "Gallery & NCC Photos" },
              { value: "kids", label: "Kids Zone Builder" },
              { value: "school", label: "Live School Data" },
            ]}
            trackColor="#FFD5C2"
            thumbColor="#ED6A5A"
            textColor="#011638"
            activeTextColor="#FFFFFF"
          />
        </div>

        <div className="mt-6">
          {activeTab === "website" && <WebsiteContentTab />}
          {activeTab === "media" && <MediaManagerTab />}
          {activeTab === "kids" && <KidsActivityBuilderTab />}
          {activeTab === "school" && <SchoolDataEntryTab />}
        </div>
      </main>
    </div>
  );
}
