import React from "react";
import { useTranslation } from "react-i18next";
import { mathGradeLabel } from "constants/mathQuest";
import { IMathClassSummaryRow } from "types/interfaces/teacherstudent.interface";
import { MasteryCell, PersistencePill } from "@/components/Teachers/report/bands";
import { GradeLevelCell, NextStepBadge } from "@/components/Teachers/report/mathDiagnosis";

interface Props {
  rows: IMathClassSummaryRow[];
  isLoading: boolean;
  failed: boolean;
  onRetry: () => void;
  onSelect: (row: IMathClassSummaryRow) => void;
}

// The amber "Above grade" badge already says it, so its flag is not repeated.
const flags = (row: IMathClassSummaryRow) =>
  (row.diagnosis?.flags ?? []).filter((flag) => !(flag === "above_grade" && row.above_grade));

const scoreColor = (score: number) =>
  score >= 80 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-red-500";

// The Math tab of the class report. Reads like the coding tabs (mastery,
// persistence, independence, next step) plus the grade the student is really
// working at against their class grade. Math Quest, math facts and the latest
// test sit together in the Activity column.
export default function MathReportTable({ rows, isLoading, failed, onRetry, onSelect }: Props) {
  const { t } = useTranslation("teacher");

  const headings = [
    t("student"),
    t("mathGradeLevel"),
    t("masteryLevel"),
    t("persistence"),
    t("independence"),
    t("mathNextStep"),
    t("mathActivity"),
    "",
  ];
  const cols = headings.length;

  // Independence and Activity drop off on narrow screens, same as the coding tabs.
  const hideBelowLg = (index: number) => (index === 4 ? "hidden lg:table-cell" : index === 6 ? "hidden xl:table-cell" : "");

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-slate-100 bg-slate-50">
            {headings.map((heading, index) => (
              <th
                key={index}
                className={`px-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 ${
                  index === cols - 1 ? "text-right" : index === 3 || index === 4 ? "text-center" : ""
                } ${hideBelowLg(index)}`}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {isLoading && (
            <tr>
              <td colSpan={cols} className="py-10 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600" />
              </td>
            </tr>
          )}

          {!isLoading && failed && (
            <tr>
              <td colSpan={cols} className="py-16 text-center text-sm text-red-600">
                <p className="font-semibold">{t("mathReportLoadFailed")}</p>
                <button type="button" onClick={onRetry} className="mt-2 font-bold underline">
                  {t("mathReportTryAgain")}
                </button>
              </td>
            </tr>
          )}

          {!isLoading && !failed && rows.length === 0 && (
            <tr>
              <td colSpan={cols} className="py-20 text-center font-semibold text-slate-400">
                {t("mathReportEmpty")}
              </td>
            </tr>
          )}

          {!isLoading &&
            !failed &&
            rows.map((row, index) => (
              <tr
                key={row.student_id}
                className={`border-b border-slate-50 transition-colors hover:bg-emerald-50/30 ${
                  index % 2 !== 0 ? "bg-slate-50/40" : ""
                }`}
              >
                <td className="px-5 py-4">
                  <p className="text-sm font-bold leading-snug text-mainColor">{row.student_name}</p>
                  {row.above_grade && (
                    <span
                      className="mt-1 inline-block rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700"
                      title={t("mathAboveGradeTip", {
                        count: row.above_grade.mastered,
                        top: row.above_grade.top_grade ? mathGradeLabel(row.above_grade.top_grade, t) : "-",
                        challenges: row.above_grade.challenges_passed,
                      })}
                    >
                      {t("mathAboveGradeBadge")}
                    </span>
                  )}
                  {flags(row).length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {flags(row).map((flag) => (
                        <span
                          key={flag}
                          className="rounded border border-emerald-100 bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-700"
                        >
                          {t(`mathFlag_${flag}`, { defaultValue: flag.replace(/_/g, " ") })}
                        </span>
                      ))}
                    </div>
                  )}
                  {!row.has_activity && <p className="mt-0.5 text-[10px] text-slate-500">{t("mathReportNoActivity")}</p>}
                </td>

                <td className="px-5 py-4" title={row.diagnosis?.summary}>
                  <GradeLevelCell diagnosis={row.diagnosis} />
                </td>

                <td className="px-5 py-4">
                  <MasteryCell band={row.diagnosis?.mastery_band} />
                </td>

                <td className="px-5 py-4 text-center">
                  <PersistencePill band={row.diagnosis?.persistence_band} />
                </td>

                <td className="hidden px-5 py-4 text-center lg:table-cell">
                  {row.diagnosis?.independence_band ? (
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {t(`mathIndependence_${row.diagnosis.independence_band}`)}
                    </span>
                  ) : (
                    <span className="text-slate-300">-</span>
                  )}
                </td>

                <td className="px-5 py-4">
                  <NextStepBadge action={row.diagnosis?.recommended_action} />
                </td>

                <td className="hidden space-y-0.5 px-5 py-4 text-xs text-slate-600 xl:table-cell">
                  <p>
                    <span className="font-bold text-slate-500">{t("mathReportColQuest")}: </span>
                    {row.quest.answered > 0
                      ? `${t("mathReportQuestValue", { mastered: row.quest.mastered, practicing: row.quest.practicing })} · ${t("mathReportAccuracy", { accuracy: row.quest.accuracy })}`
                      : t("mathReportNoActivity")}
                  </p>
                  <p>
                    <span className="font-bold text-slate-500">{t("mathReportColFacts")}: </span>
                    {row.facts.assigned > 0 || row.facts.answered > 0
                      ? t("mathReportFactsValue", { mastered: row.facts.mastered, assigned: row.facts.assigned })
                      : t("mathReportNoneAssigned")}
                  </p>
                  <p>
                    <span className="font-bold text-slate-500">{t("mathReportColTest")}: </span>
                    {row.latest_test ? (
                      <span className={`font-bold ${scoreColor(row.latest_test.score)}`}>
                        {row.latest_test.score}%{" "}
                        <span className="font-normal text-slate-500">
                          {row.latest_test.grade
                            ? t("mathReportTestValue", {
                                kind: t(`mathTestKind_${row.latest_test.kind}`),
                                grade: mathGradeLabel(row.latest_test.grade, t),
                              })
                            : t(`mathTestKind_${row.latest_test.kind}`)}
                        </span>
                      </span>
                    ) : (
                      t("mathReportNoTest")
                    )}
                  </p>
                  {row.last_activity && (
                    <p className="text-slate-400">
                      {t("mathReportColLastActive")}: {new Date(row.last_activity).toLocaleDateString()}
                    </p>
                  )}
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onSelect(row)}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm transition-all duration-150 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white"
                  >
                    {t("viewDetails")}
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
