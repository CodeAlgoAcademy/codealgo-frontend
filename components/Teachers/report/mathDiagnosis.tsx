import React from "react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { mathGradeLabel } from "constants/mathQuest";
import { IMathDiagnosis, IMathDiagnosisFull, IMathDiagnosisGrade } from "types/interfaces/teacherstudent.interface";

// Grade gap diagnosis for Math Quest (academics/math_quest/diagnosis.py): the
// grade a student is really working at, how far that is from their class grade,
// and the standards Math Quest puts in front of them next.

const ACTION_STYLE: Record<string, { labelKey: string; className: string }> = {
  remediation_needed: { labelKey: "remediationNeeded", className: "border-red-200 bg-red-50 text-red-700" },
  needs_review: { labelKey: "needsReview", className: "border-amber-200 bg-amber-50 text-amber-700" },
  on_track: { labelKey: "onTrack", className: "border-blue-200 bg-blue-50 text-blue-700" },
  ready_to_accelerate: { labelKey: "readyToAccelerate", className: "border-emerald-200 bg-emerald-50 text-emerald-700" },
};

export function NextStepBadge({ action }: { action?: string | null }) {
  const { t } = useTranslation("teacher");
  const style = action ? ACTION_STYLE[action] : undefined;
  if (!style) return <span className="text-slate-300">-</span>;
  return (
    <span className={`inline-block whitespace-nowrap rounded-md border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${style.className}`}>
      {t(style.labelKey)}
    </span>
  );
}

const grade = (code: string, t: TFunction<any, any>) => (code ? mathGradeLabel(code, t) : "-");

/** Short label for how far off grade level the student is. */
export function gapLabel(d: IMathDiagnosis, t: TFunction<any, any>): { text: string; className: string } | null {
  switch (d.status) {
    case "behind":
      return {
        text: String(t("mathGapBehind", { count: d.gap ?? 0 })),
        className: "border-red-200 bg-red-50 text-red-700",
      };
    case "struggling":
      return { text: String(t("mathGapStruggling")), className: "border-orange-200 bg-orange-50 text-orange-700" };
    case "on_grade":
      return { text: String(t("mathGapOnGrade")), className: "border-emerald-200 bg-emerald-50 text-emerald-700" };
    case "above":
      return { text: String(t("mathGapAbove", { count: Math.abs(d.gap ?? 0) })), className: "border-amber-200 bg-amber-50 text-amber-700" };
    case "checking":
      return { text: String(t("mathGapChecking")), className: "border-slate-200 bg-slate-50 text-slate-600" };
    default:
      return null;
  }
}

/** One translated sentence that says what the diagnosis found. */
export function diagnosisSentence(d: IMathDiagnosis, t: TFunction<any, any>): string {
  const working = grade(d.working_grade, t);
  const enrolled = grade(d.enrolled_grade, t);
  const probe = d.probe_grade ? " " + t("mathDiagProbe", { grade: grade(d.probe_grade, t) }) : "";
  switch (d.status) {
    case "behind":
      return t("mathDiagBehind", { working, enrolled, count: d.gap ?? 0 }) + probe;
    case "struggling":
      return t("mathDiagStruggling", { enrolled }) + probe;
    case "on_grade":
      return String(t("mathDiagOnGrade", { enrolled }));
    case "above":
      return String(t("mathDiagAbove", { working, enrolled }));
    case "checking":
      return String(t("mathDiagChecking", { working }));
    case "working":
      return String(t("mathDiagWorking", { working }));
    default:
      return String(t("mathDiagNoData"));
  }
}

/** The Grade level cell on the Math tab of the class report. */
export function GradeLevelCell({ diagnosis }: { diagnosis?: IMathDiagnosis | null }) {
  const { t } = useTranslation("teacher");
  if (!diagnosis || diagnosis.status === "not_enough_data") {
    return <span className="text-xs font-medium text-slate-400">{t("notAssessed")}</span>;
  }
  const label = gapLabel(diagnosis, t);
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold text-slate-700">
        {diagnosis.working_grade ? t("mathWorkingAt", { grade: grade(diagnosis.working_grade, t) }) : t("notAssessed")}
      </p>
      {label && (
        <span className={`inline-block w-fit rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${label.className}`}>
          {label.text}
        </span>
      )}
    </div>
  );
}

const STEP_STYLE: Record<IMathDiagnosisGrade["state"], string> = {
  secure: "bg-emerald-500 text-white border-emerald-500",
  shaky: "bg-amber-400 text-white border-amber-400",
  gap: "bg-red-500 text-white border-red-500",
  unknown: "bg-white text-slate-400 border-slate-200",
};

/** The diagnosis in full, at the top of one student's math report. */
export function MathDiagnosisPanel({ diagnosis }: { diagnosis?: IMathDiagnosisFull | null }) {
  const { t } = useTranslation("teacher");
  if (!diagnosis) return null;
  const label = gapLabel(diagnosis, t);
  const enrolledRank = diagnosis.enrolled_grade === "K" ? 0 : Number(diagnosis.enrolled_grade);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2" aria-labelledby="math-diagnosis-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-600">{t("mathDiagTitle")}</p>
          <h3 id="math-diagnosis-title" className="mt-1 text-base font-bold text-slate-800">
            {diagnosisSentence(diagnosis, t)}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {label && (
            <span className={`rounded border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${label.className}`}>{label.text}</span>
          )}
          <NextStepBadge action={diagnosis.recommended_action} />
        </div>
      </div>

      {/* Grade ladder: one step per grade, coloured by how secure it is */}
      <div className="mt-4">
        <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{t("mathDiagLadder")}</p>
        <ol className="flex flex-wrap gap-2">
          {diagnosis.grades.map((g, i) => {
            const isEnrolled = !Number.isNaN(enrolledRank) && i === Math.min(enrolledRank, 6) && diagnosis.enrolled_grade !== "";
            const isWorking = g.grade === diagnosis.working_grade;
            return (
              <li key={g.grade} className="flex flex-col items-center gap-1">
                <span
                  title={t(`mathDiagState_${g.state}`) + (g.score !== null ? ` · ${g.score}%` : "")}
                  className={`flex h-10 w-12 items-center justify-center rounded-lg border-2 text-sm font-black ${STEP_STYLE[g.state]} ${
                    isWorking ? "ring-2 ring-indigo-500 ring-offset-2" : ""
                  }`}
                >
                  {g.grade}
                </span>
                <span className="h-3 text-[9px] font-bold uppercase text-slate-400">
                  {isEnrolled ? t("mathDiagEnrolled") : isWorking ? t("mathDiagWorkingShort") : ""}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
          {(["secure", "shaky", "gap", "unknown"] as const).map((state) => (
            <span key={state} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm border ${STEP_STYLE[state]}`} />
              {t(`mathDiagState_${state}`)}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{t("mathDiagGapStandards")}</p>
          {diagnosis.gap_standards.length === 0 ? (
            <p className="text-sm text-slate-400">{t("mathDiagNoGaps")}</p>
          ) : (
            <ul className="space-y-1.5">
              {diagnosis.gap_standards.slice(0, 8).map((s) => (
                <li key={s.code} className="text-sm leading-snug text-slate-700">
                  <code className="mr-1.5 rounded bg-red-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-red-700">{s.code}</code>
                  {s.description}
                  {s.accuracy !== null && s.accuracy !== undefined && (
                    <span className="ml-1 text-xs text-slate-400">({t("mathReportAccuracy", { accuracy: s.accuracy })})</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{t("mathDiagPath")}</p>
          {diagnosis.path_detail.length === 0 ? (
            <p className="text-sm text-slate-400">{t("mathDiagNoPath")}</p>
          ) : (
            <ol className="space-y-1.5">
              {diagnosis.path_detail.slice(0, 8).map((s, i) => (
                <li key={s.code} className="flex gap-2 text-sm leading-snug text-slate-700">
                  <span className="w-4 flex-shrink-0 text-right text-xs font-bold text-slate-400">{i + 1}</span>
                  <span>
                    <code className="mr-1.5 rounded bg-indigo-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-indigo-700">{s.code}</code>
                    {s.description}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-2 text-xs text-slate-500">{t("mathDiagPathHelp")}</p>
        </div>
      </div>
    </section>
  );
}
