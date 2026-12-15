import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import http from "axios.config";
import { RootState } from "store/store";
import { getAccessToken } from "utils/getTokens";

// Class wide switch for the in game "Show me how" help, which walks a student
// through the answer after a few failed tries. On by default.
export default function ShowMeHowCard() {
   const { t } = useTranslation("teacher");
   const { id: classId } = useSelector((state: RootState) => state.currentClass);

   const [enabled, setEnabled] = useState<boolean | null>(null);
   const [saving, setSaving] = useState(false);
   const [error, setError] = useState("");

   useEffect(() => {
      if (!classId) return;
      setEnabled(null);
      setError("");
      http
         .get(`/academics/class/${classId}`, { headers: { Authorization: `Bearer ${getAccessToken()}` } })
         .then(({ data }) => setEnabled(data?.showMeHowEnabled !== false))
         .catch(() => setError(t("showMeHowLoadError")));
   }, [classId, t]);

   const toggle = async () => {
      if (enabled === null) return;
      const next = !enabled;
      setSaving(true);
      setError("");
      try {
         const { data } = await http.patch(
            `/academics/class/${classId}`,
            { showMeHowEnabled: next },
            { headers: { Authorization: `Bearer ${getAccessToken()}` } }
         );
         setEnabled(data?.showMeHowEnabled !== false);
      } catch {
         setError(t("showMeHowSaveError"));
      } finally {
         setSaving(false);
      }
   };

   if (!classId) return null;

   const on = enabled === true;

   return (
      <div className="mb-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
         <div className="flex items-center justify-between">
            <div className="pr-4">
               <h3 className="text-lg font-bold text-slate-800">{t("showMeHowClass")}</h3>
               <p className="text-sm text-slate-400">{t("showMeHowClassDesc")}</p>
            </div>
            <button
               role="switch"
               aria-checked={on}
               aria-label={t("showMeHowClass")}
               disabled={saving || enabled === null}
               onClick={toggle}
               className={`relative h-9 w-16 shrink-0 rounded-full transition-all ${on ? "bg-green-500" : "bg-slate-300"} ${
                  saving || enabled === null ? "opacity-50" : ""
               }`}
            >
               <div className={`absolute top-1.5 h-6 w-6 rounded-full bg-white shadow-sm transition-all ${on ? "left-8" : "left-1.5"}`} />
            </button>
         </div>
         {error && <p className="mt-3 text-sm font-medium text-red-500">{error}</p>}
      </div>
   );
}
