import React from "react";
import { useTranslation } from "react-i18next";

// Mastery and persistence cells shared by every tab of the class report
// (block coding, Python and math), so the three read the same way.

export const MASTERY_CONFIG: Record<
  string,
  {
    labelKey: string;
    color: string;
    bg: string;
    border: string;
    dot: string;
    pct: number;
  }
> = {
  advanced: {
    labelKey: "masteryAdvanced",
    color: "#065f46",
    bg: "#ecfdf5",
    border: "#6ee7b7",
    dot: "#10b981",
    pct: 100,
  },
  proficient: {
    labelKey: "masteryProficient",
    color: "#1d4ed8",
    bg: "#eff6ff",
    border: "#93c5fd",
    dot: "#3b82f6",
    pct: 80,
  },
  secure: {
    labelKey: "masterySecure",
    color: "#5b21b6",
    bg: "#f5f3ff",
    border: "#c4b5fd",
    dot: "#8b5cf6",
    pct: 65,
  },
  developing: {
    labelKey: "masteryDeveloping",
    color: "#92400e",
    bg: "#fffbeb",
    border: "#fcd34d",
    dot: "#f59e0b",
    pct: 45,
  },
  emerging: {
    labelKey: "masteryEmerging",
    color: "#9a3412",
    bg: "#fff7ed",
    border: "#fdba74",
    dot: "#f97316",
    pct: 25,
  },
  remediation: {
    labelKey: "masteryRemediation",
    color: "#991b1b",
    bg: "#fef2f2",
    border: "#fca5a5",
    dot: "#ef4444",
    pct: 10,
  },
};

export const MASTERY_ORDER = [
  "advanced",
  "proficient",
  "secure",
  "developing",
  "emerging",
  "remediation",
];

export const PERSISTENCE_CONFIG: Record<
  string,
  {
    labelKey: string;
    color: string;
    bg: string;
    border: string;
  }
> = {
  high: {
    labelKey: "persistenceHigh",
    color: "#065f46",
    bg: "#ecfdf5",
    border: "#6ee7b7",
  },
  medium: {
    labelKey: "persistenceMedium",
    color: "#92400e",
    bg: "#fffbeb",
    border: "#fcd34d",
  },
  emerging: {
    labelKey: "persistenceEmerging",
    color: "#9a3412",
    bg: "#fff7ed",
    border: "#fdba74",
  },
  low: {
    labelKey: "persistenceLow",
    color: "#991b1b",
    bg: "#fef2f2",
    border: "#fca5a5",
  },
};

export function MasteryCell({ band }: { band?: string | null }) {
  const { t } = useTranslation("teacher");

  const key = band?.toLowerCase();
  const cfg = key ? MASTERY_CONFIG[key] : undefined;

  if (!cfg) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-slate-400">
          <span className="inline-block h-2 w-2 rounded-full bg-slate-200" />
          {t("notAssessed")}
        </span>

        <div className="h-1.5 w-28 rounded-full bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span
        style={{
          color: cfg.color,
          background: cfg.bg,
          border: `1px solid ${cfg.border}`,
        }}
        className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
      >
        <span
          style={{ background: cfg.dot }}
          className="h-2 w-2 flex-shrink-0 rounded-full"
        />

        {t(cfg.labelKey)}
      </span>

      <div className="flex w-28 items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            style={{
              width: `${cfg.pct}%`,
              background: cfg.dot,
            }}
            className="h-full rounded-full transition-all duration-700"
          />
        </div>

        <span className="w-7 text-right font-mono text-[10px] text-slate-400">
          {cfg.pct}%
        </span>
      </div>
    </div>
  );
}

export function PersistencePill({ band }: { band?: string | null }) {
  const { t } = useTranslation("teacher");

  if (!band) {
    return <span className="font-medium text-slate-300">—</span>;
  }

  const cfg = PERSISTENCE_CONFIG[band.toLowerCase()];

  if (!cfg) {
    return (
      <span className="font-medium capitalize text-slate-400">
        {band}
      </span>
    );
  }

  return (
    <span
      style={{
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
      }}
      className="inline-block rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide"
    >
      {t(cfg.labelKey)}
    </span>
  );
}
