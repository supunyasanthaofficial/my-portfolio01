"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Calendar,
  MapPin,
  ExternalLink,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { EXPERIENCES, EXPERIENCE_FILTERS } from "@/data/experience";

export default function Experience() {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>(EXPERIENCES[0]?.id ?? "");

  const filteredExperiences =
    activeFilter === "All"
      ? EXPERIENCES
      : EXPERIENCES.filter((item) => item.type === activeFilter);

  const activeExperience =
    filteredExperiences.find((item) => item.id === selectedId) ??
    filteredExperiences[0];

  return (
    <section
      id="experience"
      className="relative z-20 py-28 md:py-36 bg-black text-white px-4 sm:px-8 overflow-hidden border-t border-neutral-900"
    >
      {/* Ambient background glow */}
      <div className="absolute top-1/3 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 -right-40 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono font-semibold uppercase tracking-widest mb-4">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              Career & Roles
            </div>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter uppercase italic text-white">
              Work <span className="text-blue-500">Experience.</span>
            </h2>
            <p className="text-neutral-400 text-sm md:text-base font-mono uppercase tracking-wider mt-3">
              Roles, collaborations, and engineering milestones
            </p>
          </div>

          {/* Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter experience by type"
          >
            {EXPERIENCE_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer border ${
                    isActive
                      ? "bg-blue-500/20 border-blue-500 text-blue-400 font-semibold shadow-sm shadow-blue-500/20"
                      : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200"
                  }`}
                  suppressHydrationWarning
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Master-Detail Interactive Layout */}
        {activeExperience && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Role Selector */}
            <div
              role="tablist"
              aria-label="Experience roles"
              className="lg:col-span-5 flex flex-col gap-3"
            >
              {filteredExperiences.map((item, index) => {
                const isSelected = item.id === activeExperience.id;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="tab"
                    id={`exp-tab-${item.id}`}
                    aria-selected={isSelected}
                    aria-controls={`exp-panel-${item.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    onClick={() => setSelectedId(item.id)}
                    className={`relative text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer group ${
                      isSelected
                        ? "bg-neutral-900/90 border-blue-500/50 shadow-lg shadow-blue-950/30"
                        : "bg-neutral-900/40 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-900/70"
                    }`}
                    suppressHydrationWarning
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="activeExperienceBar"
                        className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-blue-500"
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}

                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-xs font-mono text-blue-400 uppercase tracking-wider">
                        {item.period}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.current && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            Current
                          </span>
                        )}
                        <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-neutral-800/90 text-neutral-400 border border-neutral-700/60">
                          {item.type}
                        </span>
                      </div>
                    </div>

                    <h3
                      className={`text-lg font-bold tracking-tight transition-colors ${
                        isSelected
                          ? "text-white"
                          : "text-neutral-200 group-hover:text-white"
                      }`}
                    >
                      {item.role}
                    </h3>

                    <div className="flex items-center justify-between mt-1.5">
                      <p className="text-sm text-neutral-400 font-medium">
                        {item.company}
                      </p>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform ${
                          isSelected
                            ? "text-blue-400 translate-x-0.5"
                            : "text-neutral-600 group-hover:text-neutral-400 group-hover:translate-x-0.5"
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Column: Detailed View */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeExperience.id}
                  role="tabpanel"
                  id={`exp-panel-${activeExperience.id}`}
                  aria-labelledby={`exp-tab-${activeExperience.id}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="p-6 sm:p-8 rounded-3xl bg-neutral-900/60 border border-neutral-800 backdrop-blur-xl shadow-2xl"
                >
                  {/* Top Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-neutral-800/80">
                    <div>
                      <div className="flex items-center gap-2 text-blue-400 text-xs font-mono uppercase tracking-widest mb-2">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>{activeExperience.type}</span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        {activeExperience.role}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-400">
                        {activeExperience.companyUrl ? (
                          <a
                            href={activeExperience.companyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-medium transition-colors"
                          >
                            <span>{activeExperience.company}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-neutral-200 font-medium">
                            {activeExperience.company}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-400">
                          <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                          {activeExperience.period}
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-xs font-mono text-neutral-400">
                          <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                          {activeExperience.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <p className="mt-6 text-neutral-300 leading-relaxed text-sm sm:text-base">
                    {activeExperience.summary}
                  </p>

                  {/* Key Highlights */}
                  <div className="mt-7">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-neutral-400 mb-4">
                      <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                      <span>Key Contributions</span>
                    </div>
                    <ul className="space-y-3">
                      {activeExperience.highlights.map((highlight, idx) => (
                        <motion.li
                          key={highlight}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: idx * 0.05 }}
                          className="flex items-start gap-3 text-sm text-neutral-300 leading-relaxed"
                        >
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          <span>{highlight}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {/* Tech Stack */}
                  <div className="mt-8 pt-6 border-t border-neutral-800/80">
                    <p className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-3">
                      Technologies Used
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeExperience.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-full text-xs font-mono bg-blue-500/10 border border-blue-500/25 text-blue-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
