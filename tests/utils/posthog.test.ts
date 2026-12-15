/**
 * utils/posthog.ts. CodeAlgo's users are K-8 students, so the rules that keep
 * children's data out of PostHog are tested here rather than trusted.
 */

const mock = {
   init: jest.fn(),
   capture: jest.fn(),
   identify: jest.fn(),
   reset: jest.fn(),
   register: jest.fn(),
   startSessionRecording: jest.fn(),
   stopSessionRecording: jest.fn(),
};

jest.mock("posthog-js", () => ({ __esModule: true, default: mock }));

type Mod = typeof import("../../utils/posthog");

function login(role: string, id = 42) {
   const flags = { is_student: role === "student", is_parent: role === "parent", is_teacher: role === "teacher" };
   window.localStorage.setItem("token", JSON.stringify({ access_token: "A", user: { id, ...flags }, user_type: role }));
}

function go(path: string) {
   window.history.pushState({}, "", path);
}

async function load(key = "phc_test"): Promise<Mod> {
   process.env.NEXT_PUBLIC_POSTHOG_KEY = key;
   let mod!: Mod;
   jest.isolateModules(() => {
      mod = require("../../utils/posthog");
   });
   mod.initPostHog();
   await new Promise((r) => setTimeout(r, 0));
   return mod;
}

function beforeSend() {
   return mock.init.mock.calls[0][1].before_send as (e: any) => any;
}

beforeEach(() => {
   Object.values(mock).forEach((fn) => fn.mockReset());
   window.localStorage.clear();
   go("/");
});

test("does nothing without a project token", async () => {
   await load("");
   expect(mock.init).not.toHaveBeenCalled();
});

test("does nothing with Global Privacy Control on", async () => {
   (navigator as any).globalPrivacyControl = true;
   await load();
   delete (navigator as any).globalPrivacyControl;
   expect(mock.init).not.toHaveBeenCalled();
});

test("logged out visitor on a public page: pageview and session replay", async () => {
   go("/pricing");
   await load();
   expect(mock.init).toHaveBeenCalledWith("phc_test", expect.objectContaining({ disable_session_recording: true }));
   expect(mock.startSessionRecording).toHaveBeenCalled();
   expect(mock.capture).toHaveBeenCalledWith("$pageview");
   expect(beforeSend()({ event: "$autocapture" })).not.toBeNull();
});

test("students are never tracked", async () => {
   login("student");
   go("/");
   await load();
   expect(mock.capture).not.toHaveBeenCalled();
   expect(mock.identify).not.toHaveBeenCalled();
   expect(beforeSend()({ event: "$pageview" })).toBeNull();
   expect(beforeSend()({ event: "signup_completed" })).toBeNull();
});

test("/students pages are never tracked, even logged out", async () => {
   await load();
   go("/students/billing");
   expect(beforeSend()({ event: "$pageview" })).toBeNull();
});

test("parent dashboard: no replay, no autocapture, named events and identity by id only", async () => {
   login("parent", 7);
   go("/parents");
   const mod = await load();
   expect(mock.startSessionRecording).not.toHaveBeenCalled();
   expect(mock.identify).toHaveBeenCalledWith("7", { role: "parent" });
   expect(beforeSend()({ event: "$autocapture" })).toBeNull();
   expect(beforeSend()({ event: "$pageview" })).not.toBeNull();
   mod.capturePostHog("payment_succeeded", { kind: "payment" });
   expect(mock.capture).toHaveBeenCalledWith("payment_succeeded", { kind: "payment" });
});

test("replay stops when a visitor moves into a logged in area", async () => {
   go("/");
   const mod = await load();
   expect(mock.startSessionRecording).toHaveBeenCalledTimes(1);
   login("parent");
   go("/parents");
   mod.onPostHogRouteChange();
   expect(mock.stopSessionRecording).toHaveBeenCalled();
});

test("logout resets the browser", async () => {
   const mod = await load();
   mod.resetPostHog();
   expect(mock.reset).toHaveBeenCalled();
});
