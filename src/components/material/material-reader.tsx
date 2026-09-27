"use client";

import { BookMarked, CheckCircle2, ChevronDown, Zap } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ProgressBar } from "@/components/ui/progress-bar";
import { saveMaterialProgressAction } from "@/app/(material)/actions";
import { cx, slugifyText } from "@/lib/utils";
import type { MaterialSectionRow } from "@/types/database";

/**
 * Pembaca materi (Bagian 10.6):
 * - Desktop: sidebar/TOC sticky.
 * - Mobile: dropdown/horizontal nav.
 * - Progress tersimpan otomatis berdasarkan bagian yang sudah dibaca,
 *   dan tombol "Tandai Selesai" untuk mencapai 100%.
 */

interface MaterialReaderProps {
  materialId: string;
  title: string;
  description: string | null;
  content: string | null;
  tips: string | null;
  sections: MaterialSectionRow[];
  initialProgress: number;
  initialStatus: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
}

/** Bagian "Cara Cepat" ditandai khusus (icon ⚡) sesuai Bagian 10.6. */
function isQuickTipSection(title: string): boolean {
  const normalized = title.toLowerCase();
  return normalized.includes("cara cepat") || normalized.includes("quick");
}

export function MaterialReader({
  materialId,
  title,
  description,
  content,
  tips,
  sections,
  initialProgress,
  initialStatus,
}: MaterialReaderProps) {
  const orderedSections = useMemo(
    () => [...sections].sort((a, b) => a.order_number - b.order_number),
    [sections],
  );

  const [progress, setProgress] = useState(initialProgress);
  const [status, setStatus] = useState(initialStatus);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());

  const totalSections = orderedSections.length;

  // Simpan progress ke database (debounce sederhana).
  const persist = useCallback(
    async (percent: number) => {
      setSaving(true);
      const result = await saveMaterialProgressAction(materialId, percent);
      setSaving(false);
      if (result.ok) {
        setSavedAt(new Date());
        if (result.status) {
          setStatus(result.status as typeof status);
        }
      }
    },
    [materialId],
  );

  // Tandai bagian terbaca saat muncul di layar (IntersectionObserver).
  useEffect(() => {
    if (totalSections === 0) return;

    const readIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        let changed = false;
        entries.forEach((entry) => {
          const id = (entry.target as HTMLElement).dataset.sectionId;
          if (!id) return;
          if (entry.isIntersecting) {
            setActiveId(id);
            if (!readIds.has(id)) {
              readIds.add(id);
              changed = true;
            }
          }
        });

        if (changed) {
          const percent = Math.min(
            99,
            Math.max(1, Math.round((readIds.size / totalSections) * 100)),
          );
          setProgress((previous) => (percent > previous ? percent : previous));
        }
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: 0.15 },
    );

    sectionRefs.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [orderedSections, totalSections]);

  // Autosave berkala bila progress berubah (tidak lebih dari sekali per 4 detik).
  useEffect(() => {
    if (progress <= initialProgress) return;
    const timer = window.setTimeout(() => {
      void persist(progress);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [progress, initialProgress, persist]);

  async function handleMarkComplete() {
    setProgress(100);
    setStatus("COMPLETED");
    await persist(100);
  }

  function scrollToSection(id: string) {
    const element = sectionRefs.current.get(id);
    if (!element) return;
    const top = element.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: "smooth" });
    setMobileTocOpen(false);
  }

  const tocItems = orderedSections.map((section) => ({
    id: section.id,
    title: section.title,
    anchor: slugifyText(section.title),
  }));

  return (
    <>
    <div className="row g-4 g-lg-5">
      {/* TOC — desktop */}
      <aside className="col-12 col-lg-3 d-none d-lg-block">
        <nav className="pal-toc" aria-label="Daftar isi materi">
          <p className="small fw-bold text-muted-pal mb-2 text-uppercase" style={{ letterSpacing: "0.05em" }}>
            Daftar Isi
          </p>
          {tocItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cx(
                "pal-toc-link w-100 text-start border-0 bg-transparent",
                activeId === item.id && "pal-toc-link--active",
              )}
              onClick={() => scrollToSection(item.id)}
            >
              {item.title}
            </button>
          ))}

          <hr className="pal-divider" />

          <ProgressBar value={progress} size="sm" label="Progress baca" />

          <button
            type="button"
            className="btn btn-pal btn-sm w-100 mt-3"
            onClick={handleMarkComplete}
            disabled={status === "COMPLETED" || saving}
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            {status === "COMPLETED" ? "Sudah Selesai" : "Tandai Selesai"}
          </button>

          {savedAt ? (
            <p className="small text-muted-pal text-center mt-2 mb-0">
              {saving ? "Menyimpan..." : "Progress tersimpan ✓"}
            </p>
          ) : null}
        </nav>
      </aside>

      {/* Konten */}
      <div className="col-12 col-lg-9">
        {/* TOC — mobile */}
        <div className="d-lg-none mb-3">
          <button
            type="button"
            className="btn btn-pal-outline w-100"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-expanded={mobileTocOpen}
            aria-controls="toc-mobile"
          >
            <BookMarked size={16} aria-hidden="true" />
            Daftar Isi
            <ChevronDown
              size={16}
              aria-hidden="true"
              style={{ transform: mobileTocOpen ? "rotate(180deg)" : undefined, transition: "transform 200ms" }}
            />
          </button>

          {mobileTocOpen ? (
            <div id="toc-mobile" className="pal-card mt-2 pal-animate-fade">
              {tocItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cx(
                    "pal-toc-link w-100 text-start border-0 bg-transparent",
                    activeId === item.id && "pal-toc-link--active",
                  )}
                  onClick={() => scrollToSection(item.id)}
                >
                  {item.title}
                </button>
              ))}
              <hr className="pal-divider" />
              <ProgressBar value={progress} size="sm" label="Progress baca" />
            </div>
          ) : (
            <div className="mt-2">
              <ProgressBar value={progress} size="sm" label="Progress baca" />
            </div>
          )}
        </div>

        <article className="pal-prose">
          <h1 className="h3 fw-bold mb-2">{title}</h1>
          {description ? (
            <p className="text-muted-pal mb-4" style={{ fontSize: "1rem", lineHeight: 1.7 }}>
              {description}
            </p>
          ) : null}

          {content ? (
            <section className="mb-4">
              <p>{content}</p>
            </section>
          ) : null}

          {orderedSections.map((section) => (
            <section
              key={section.id}
              id={slugifyText(section.title)}
              data-section-id={section.id}
              ref={(element) => {
                if (element) sectionRefs.current.set(section.id, element);
                else sectionRefs.current.delete(section.id);
              }}
              className="mb-4"
            >
              <h2 className="h5 fw-bold d-flex align-items-center gap-2">
                {isQuickTipSection(section.title) ? (
                  <span className="pal-icon-badge pal-icon-badge--gradient" aria-hidden="true" style={{ width: 34, height: 34 }}>
                    <Zap size={17} />
                  </span>
                ) : null}
                {section.title}
              </h2>

              {isQuickTipSection(section.title) ? (
                <div className="pal-tip-card pal-tip-card--quick">
                  <p className="mb-0" style={{ whiteSpace: "pre-line", lineHeight: 1.8 }}>
                    {section.content}
                  </p>
                </div>
              ) : (
                <p style={{ whiteSpace: "pre-line" }}>{section.content}</p>
              )}
            </section>
          ))}

          {tips ? (
            <section className="pal-tip-card mb-4">
              <h2 className="h6 fw-bold d-flex align-items-center gap-2 mb-2">
                <Zap size={16} aria-hidden="true" />
                Tips Belajar
              </h2>
              <p className="mb-0" style={{ lineHeight: 1.8 }}>
                {tips}
              </p>
            </section>
          ) : null}
        </article>

        {/* Aksi penutup + status (mobile friendly) */}
        <div className="pal-card d-flex flex-column flex-md-row align-items-md-center gap-3">
          <div className="flex-grow-1">
            <p className="fw-bold mb-1">
              {status === "COMPLETED"
                ? "Materi ini sudah kamu selesaikan 🎉"
                : progress > 0
                  ? "Lanjutkan membaca sampai selesai untuk menandai materi ini tuntas."
                  : "Mulai baca dari bagian pertama, lalu tandai selesai di akhir."}
            </p>
            <p className="small text-muted-pal mb-0">
              {saving
                ? "Menyimpan progress..."
                : savedAt
                  ? "Progress tersimpan ✓"
                  : "Progress disimpan otomatis saat kamu membaca."}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-pal flex-shrink-0"
            onClick={handleMarkComplete}
            disabled={status === "COMPLETED" || saving}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            {status === "COMPLETED" ? "Selesai" : "Tandai Selesai"}
          </button>
        </div>
      </div>
    </div>

      {/* Action bar sticky (mobile/tablet): tombol Tandai Selesai selalu di dalam
          jangkauan dan tidak pernah "terkubur" di bawah konten/footer. */}
      <div className="pal-sticky-mobile-cta d-lg-none">
        <div className="d-flex align-items-center gap-3">
          <p className="fw-bold small mb-0 flex-grow-1">
            {saving
              ? "Menyimpan progress..."
              : status === "COMPLETED"
                ? "Materi selesai 🎉"
                : `Progress ${progress}%`}
          </p>
          <button
            type="button"
            className="btn btn-pal btn-sm flex-shrink-0"
            onClick={handleMarkComplete}
            disabled={status === "COMPLETED" || saving}
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            {status === "COMPLETED" ? "Selesai" : "Tandai Selesai"}
          </button>
        </div>
      </div>
    </>
  );
}
