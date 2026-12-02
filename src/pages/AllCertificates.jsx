import { useState } from "react";
import { certificates } from "../data/certificates";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ImageFrame from "../components/ImageFrame";
import Breadcrumb from "../components/Breadcrumb";

const VISIBLE_COUNT = 5;

export default function AllCertificates() {
  const [visibleCount, setVisibleCount] = useState(VISIBLE_COUNT);

  return (
    <>
      <Navbar />
      <section data-reveal className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <Breadcrumb
          to="/certificates"
          backLabel="certificates"
          currentLabel="all certificates"
        />
        <h1 className="font-[var(--font-display)] text-3xl sm:text-4xl font-semibold tracking-tight mt-8 mb-8 sm:mb-12">
          All Certificates
        </h1>
        <div className="space-y-px">
          {certificates.slice(0, visibleCount).map((certificate, i) => (
            <article
              key={certificate.title}
              className="py-6 sm:py-8 border-b border-[var(--color-line)] grid grid-cols-1 md:grid-cols-[80px_1fr] gap-2 sm:gap-3 items-start"
            >
              <span className="font-[var(--font-mono)] font-bold text-[var(--color-bg)] bg-[var(--color-ink)] w-8 h-8 rounded-full flex items-center justify-center text-sm">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-4 sm:gap-6">
                <div className="min-w-0 flex-1">
                  <h2 className="font-[var(--font-display)] text-xl sm:text-2xl font-semibold tracking-tight">
                    {certificate.title}
                  </h2>
                  <p className="font-[var(--font-mono)] text-xs text-[var(--color-muted)] mt-1">
                    {certificate.issuer} · Terbit {certificate.issued} · Berlaku hingga{" "}
                    {certificate.expires}
                  </p>
                  {certificate.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {certificate.skills.map((skill) => (
                        <span
                          key={skill}
                          className="font-[var(--font-mono)] text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-white text-[var(--color-ink)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <ImageFrame
                  src={certificate.image}
                  alt={`Sertifikat ${certificate.title}`}
                  label="Gambar sertifikat"
                  className="sm:w-56 shrink-0"
                />
              </div>
            </article>
          ))}
        </div>
        {visibleCount < certificates.length && (
          <div className="flex justify-center mt-8">
            <button
              onClick={() => setVisibleCount((count) => count + VISIBLE_COUNT)}
              className="font-[var(--font-mono)] text-sm border border-[var(--color-line)] rounded-full px-6 py-2.5 hover:bg-[var(--color-accent-soft)] transition-colors"
            >
              Muat Lebih Banyak ({certificates.length - visibleCount} lagi)
            </button>
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}
