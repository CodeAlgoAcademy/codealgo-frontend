import React from "react";
import { render, screen } from "@testing-library/react";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import teacherEn from "locales/en/teacher.json";
import MathReportTable from "@/components/Teachers/report/MathReportTable";
import { MathDiagnosisPanel } from "@/components/Teachers/report/mathDiagnosis";
import { IMathClassSummaryRow, IMathDiagnosisFull } from "types/interfaces/teacherstudent.interface";

i18n.use(initReactI18next).init({
  lng: "en",
  ns: ["teacher"],
  defaultNS: "teacher",
  resources: { en: { teacher: teacherEn } },
  interpolation: { escapeValue: false },
});

const diagnosis: IMathDiagnosisFull = {
  status: "behind",
  enrolled_grade: "3",
  working_grade: "1",
  focus_grade: "1",
  probe_grade: "",
  gap: 2,
  mastery_band: "emerging",
  persistence_band: "medium",
  independence_band: "guided",
  recommended_action: "remediation_needed",
  flags: ["grade_gap"],
  summary: "Working at grade 1 level, 2 grades below grade 3.",
  grades: ["K", "1", "2", "3", "4", "5", "6"].map((grade, i) => ({
    grade,
    state: i === 0 ? "secure" : i < 4 ? "gap" : "unknown",
    score: i < 4 ? 30 : null,
    evidence: i < 4 ? 4 : 0,
    total: 20,
    mastered: 0,
    weak: 3,
  })),
  gap_standards: [{ code: "1.OA.A.1", grade: "1", description: "Use addition and subtraction within 20", state: "weak", accuracy: 30 }],
  path: ["1.OA.A.1"],
  path_detail: [{ code: "1.OA.A.1", grade: "1", description: "Use addition and subtraction within 20", state: "weak" }],
};

const row: IMathClassSummaryRow = {
  student_id: 1,
  student_name: "Ada Lovelace",
  quest: { mastered: 2, practicing: 5, answered: 70, accuracy: 55 },
  facts: { assigned: 0, mastered: 0, answered: 0, accuracy: null },
  latest_test: null,
  above_grade: null,
  diagnosis,
  last_activity: null,
  has_activity: true,
};

describe("Math report grade gap diagnosis", () => {
  it("shows the working grade, the gap and the coding style bands", () => {
    render(<MathReportTable rows={[row]} isLoading={false} failed={false} onRetry={() => {}} onSelect={() => {}} />);
    expect(screen.getByText("Working at Grade 1")).toBeInTheDocument();
    expect(screen.getByText("2 grades behind")).toBeInTheDocument();
    expect(screen.getByText("Emerging")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toBeInTheDocument();
    expect(screen.getByText("Remediation Needed")).toBeInTheDocument();
    expect(screen.getByText("Grade gap")).toBeInTheDocument();
  });

  it("explains the gap and lists what comes next", () => {
    render(<MathDiagnosisPanel diagnosis={diagnosis} />);
    expect(screen.getByText(/Working at Grade 1 level, 2 grades below Grade 3/)).toBeInTheDocument();
    expect(screen.getAllByText("1.OA.A.1")).toHaveLength(2);
  });

  it("says when there is not enough play yet", () => {
    render(
      <MathReportTable
        rows={[{ ...row, diagnosis: { ...diagnosis, status: "not_enough_data", mastery_band: "", recommended_action: "", flags: [] } }]}
        isLoading={false}
        failed={false}
        onRetry={() => {}}
        onSelect={() => {}}
      />
    );
    expect(screen.getAllByText("Not Assessed").length).toBeGreaterThan(0);
  });
});
