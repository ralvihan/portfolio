import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "./App.css";
import { initLenis, destroyLenis } from "./lib/lenis";
import HomePage from "./pages/HomePage";
import ProjectDetail from "./pages/ProjectDetail";
import AllProjects from "./pages/AllProjects";
import ExperienceDetail from "./pages/ExperienceDetail";
import AllExperience from "./pages/AllExperience";
import AllCertificates from "./pages/AllCertificates";
import NotFound from "./pages/NotFound";

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    initLenis();
    return () => destroyLenis();
  }, []);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const targets = document.querySelectorAll("[data-reveal]");
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/techstack" element={<HomePage />} />
      <Route path="/projects" element={<HomePage />} />
      <Route path="/experience" element={<HomePage />} />
      <Route path="/certificates" element={<HomePage />} />
      <Route path="/about" element={<HomePage />} />
      <Route path="/all-projects" element={<AllProjects />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/experience/:slug" element={<ExperienceDetail />} />
      <Route path="/all-experience" element={<AllExperience />} />
      <Route path="/all-certificates" element={<AllCertificates />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}