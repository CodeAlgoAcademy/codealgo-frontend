/**
 * PostHog product analytics, alongside the first party tracker in
 * utils/siteTracker.ts.
 *
 * Off unless NEXT_PUBLIC_POSTHOG_KEY is set at build time (the project token,
 * public by design like the Stripe publishable key). posthog-js is loaded with
 * a dynamic import, so with the key unset it never reaches the browser.
 *
 * What goes to PostHog:
 *   - $pageview on every route (pages router, so sent from _app on route change)
 *   - every track("name", props) call already made through siteTracker
 *     (signup_completed, login, payment_succeeded, activate_opened, ...)
 *   - autocapture clicks and session replay on PUBLIC pages only
 *
 * Children's data. CodeAlgo is used by K-8 students, so:
 *   - nothing at all is sent while a student is logged in or on /students
 *   - inside the logged in apps (parents, teachers, organizers, activate,
 *     payment ...) only pageviews and our own named events are sent. No
 *     autocapture (element text can be a child's name), no replay
 *   - replay masks every input, and runs only for logged out visitors
 *   - identify() uses the account id and role only, never name or email
 *
 * Same opt outs as siteTracker: Global Privacy Control, ?ca_optout=1, the
 * admin heatmap iframe and automated browsers are never tracked. ?ca_internal=1
 * browsers are tagged internal=true so they can be filtered out in PostHog.
 */

type PostHog = typeof import("posthog-js").default;

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";
const HOST = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com").replace(/\/+$/, "");

// Logged in areas. Pageviews and named events only.
const PRIVATE_PREFIXES = [
   "/parents",
   "/teachers",
   "/organizers",
   "/students",
   "/activate",
   "/payment",
   "/add-student",
   "/change-password",
   "/verify-email",
   "/join",
];

const AUTO_EVENTS = new Set(["$autocapture", "$rageclick", "$dead_click", "$snapshot", "$copy_autocapture"]);

let ph: PostHog | null = null;
let loading = false;
let identifiedAs: string | null = null;
let recording = false;

function safe<T>(fn: () => T, fallback: T): T {
   try {
      return fn();
   } catch {
      return fallback;
   }
}

function read(key: string): string | null {
   return safe(() => window.localStorage.getItem(key), null);
}

function currentUser(): { uid: string | null; role: string } {
   return safe(
      () => {
         const parsed = JSON.parse(read("token") || "null");
         if (!parsed?.access_token) return { uid: null, role: "" };
         const u = parsed.user || {};
         const role =
            parsed.user_type || (u.is_student ? "student" : u.is_teacher ? "teacher" : u.is_parent ? "parent" : u.is_organizer ? "organizer" : "");
         return { uid: u.id ? String(u.id) : null, role };
      },
      { uid: null, role: "" }
   );
}

function isPrivatePath(path: string): boolean {
   return PRIVATE_PREFIXES.some((p) => path === p || path.startsWith(p + "/"));
}

function isStudentContext(path: string): boolean {
   return path === "/students" || path.startsWith("/students/") || currentUser().role === "student";
}

function blocked(): boolean {
   if (!KEY || typeof window === "undefined") return true;
   if (safe(() => window.top !== window.self, true)) return true;
   if ((navigator as any).webdriver) return true;
   if ((navigator as any).globalPrivacyControl === true) return true;
   if (read("ca_optout") === "1") return true;
   return false;
}

/** Turns replay on for logged out visitors on public pages, off everywhere else. */
function syncRecording(path: string) {
   if (!ph) return;
   const want = !isPrivatePath(path) && !currentUser().uid;
   if (want && !recording) {
      ph.startSessionRecording();
      recording = true;
   } else if (!want && recording) {
      ph.stopSessionRecording();
      recording = false;
   }
}

/** Ties events to the account after login. Id and role only. */
function syncIdentity() {
   if (!ph) return;
   const { uid, role } = currentUser();
   if (!uid || role === "student" || uid === identifiedAs) return;
   ph.identify(uid, { role });
   identifiedAs = uid;
}

export function initPostHog() {
   if (ph || loading || blocked()) return;
   loading = true;
   import("posthog-js")
      .then(({ default: posthog }) => {
         posthog.init(KEY, {
            api_host: HOST,
            defaults: "2026-08-30",
            person_profiles: "identified_only",
            // The pages router changes routes client side; _app sends pageviews.
            capture_pageview: false,
            capture_pageleave: true,
            disable_session_recording: true,
            session_recording: { maskAllInputs: true },
            before_send: (event) => {
               if (!event) return null;
               const path = safe(() => window.location.pathname, "/");
               if (isStudentContext(path)) return null;
               if (isPrivatePath(path) && AUTO_EVENTS.has(event.event)) return null;
               return event;
            },
            loaded: (instance) => {
               if (read("ca_internal") === "1") instance.register({ internal: true });
            },
         });
         ph = posthog;
         onPostHogRouteChange();
      })
      .catch(() => {
         loading = false;
      });
}

/** Call on every routeChangeComplete. Sends the pageview and keeps replay and identity in step. */
export function onPostHogRouteChange() {
   if (!ph) return;
   const path = safe(() => window.location.pathname, "/");
   if (isStudentContext(path)) {
      if (recording) {
         ph.stopSessionRecording();
         recording = false;
      }
      return;
   }
   syncIdentity();
   syncRecording(path);
   ph.capture("$pageview");
}

/** Forwarded from siteTracker.track(). */
export function capturePostHog(name: string, props?: Record<string, unknown>) {
   if (!ph) return;
   syncIdentity();
   ph.capture(name, props);
}

/** Call on logout so the next person on this browser starts fresh. */
export function resetPostHog() {
   if (!ph) return;
   ph.reset();
   identifiedAs = null;
   recording = false;
}
