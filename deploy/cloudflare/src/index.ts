import { Container, getContainer } from "@cloudflare/containers";

/**
 * Router in front of the Next.js container.
 *
 * Thinner than the Backend Worker on purpose. Next is stateless here - no
 * server sessions, no websockets, no in-memory cache anyone reads twice - so
 * nothing has to be pinned for correctness, and requests are spread over
 * INSTANCES containers.
 *
 * This used to send every request to getContainer(binding, "main"). That is one
 * Durable Object, so it is one container, and raising max_instances in
 * wrangler.jsonc on its own would have changed nothing at all - the extra
 * instances would exist and never be addressed. The instance id is what picks
 * the container, not the limit.
 */

export interface Env {
  WEB_CONTAINER: DurableObjectNamespace<WebContainer>;
  [key: string]: unknown;
}

const CONTAINER_PORT = 3000;

/** The custom domains in wrangler.jsonc. */
const PUBLIC_HOSTS = new Set(["codealgoacademy.com", "www.codealgoacademy.com"]);

/**
 * How many containers to spread requests over. Must be <= max_instances in
 * wrangler.jsonc; anything above it just queues on containers that will never
 * be allowed to start.
 *
 * Three on "basic" is 0.75 vCPU, against 1.5 when these were "standard-1". The
 * tier drop already halves this Worker's CPU and there is no second lever here
 * to buy it back, so the count stays where it was rather than compounding it.
 *
 * Instance count is also what Durable Object compute duration bills on, so this
 * is a cost knob as well as a capacity one - raising it costs money even when
 * the extra container serves nothing, because the keep-warm cron below holds it
 * up for the whole window.
 */
const INSTANCES = 3;

/** Instance ids. Also what the keep-warm cron walks, so none of them is cold. */
const INSTANCE_IDS = Array.from({ length: INSTANCES }, (_, i) => `web-${i}`);

/**
 * Grandranker hosts the blog on blog.codealgoacademy.com. Serving it under
 * codealgoacademy.com/blog puts the posts on the main domain, so they count
 * toward it in search instead of toward a separate subdomain.
 */
const BLOG_ORIGIN = "https://blog.codealgoacademy.com";
const BLOG_PUBLIC = "https://codealgoacademy.com/blog";

/** Older posts still built by Next in pages/blog. Everything else under /blog is Grandranker. */
const LOCAL_BLOG_POSTS = new Set([
  "/blog/How-coding-helps-kids",
  "/blog/Python-vs-Scratch",
  "/blog/2024-startups-to-watch",
  "/blog/code-and-play",
  "/blog/urgent-need-for-diversity-and-inclusion-in-coding",
  "/blog/guidance-in-coding",
]);

/** Off topic posts that were taken down. Sent to the blog home instead of a 404. */
const RETIRED_BLOG_POSTS = new Set(["/blog/vaccination-for-kids"]);

const REWRITE_TYPES = /text\/html|xml|json|text\/plain|rss|atom/i;

function isBlogPath(pathname: string): boolean {
  return pathname === "/blog" || pathname.startsWith("/blog/");
}

async function proxyBlog(request: Request, url: URL): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
  }

  const upstream = new URL(url.pathname.slice("/blog".length) || "/", BLOG_ORIGIN);
  upstream.search = url.search;

  const res = await fetch(upstream.toString(), {
    method: request.method,
    headers: {
      accept: request.headers.get("accept") ?? "*/*",
      "accept-language": request.headers.get("accept-language") ?? "",
      "user-agent": request.headers.get("user-agent") ?? "",
    },
    redirect: "manual",
    cf: { cacheTtl: 300, cacheEverything: true },
  });

  const headers = new Headers(res.headers);
  const location = headers.get("location");
  if (location) headers.set("location", location.split(BLOG_ORIGIN).join(BLOG_PUBLIC));

  // Every link Grandranker writes is absolute (canonical, og:url, sitemap,
  // post links), so a plain string swap moves the whole blog over.
  const type = headers.get("content-type") ?? "";
  if (request.method === "HEAD" || !REWRITE_TYPES.test(type)) {
    return new Response(res.body, { status: res.status, headers });
  }

  const body = (await res.text())
    .split(BLOG_ORIGIN).join(BLOG_PUBLIC)
    // JSON-LD sometimes escapes its slashes.
    .split(BLOG_ORIGIN.replace(/\//g, "\\/")).join(BLOG_PUBLIC.replace(/\//g, "\\/"));
  headers.delete("content-length");
  headers.delete("content-encoding");
  return new Response(body, { status: res.status, headers });
}

/** Whatever the installed @cloudflare/containers expects as its ctx argument. */
type ContainerCtx = ConstructorParameters<typeof Container>[0];

/**
 * Runtime config forwarded into the Node process.
 *
 * Deliberately short. NEXT_PUBLIC_* values are compiled into the client bundle
 * by `next build` and cannot be set from here - putting NEXT_PUBLIC_API_URL in
 * this list would look like it worked and change nothing. Those live in
 * .env.production at build time; see the Dockerfile.
 */
const PASSTHROUGH_KEYS = ["NODE_ENV", "URL_GAME"] as const;

function nodeEnv(env: Env): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of PASSTHROUGH_KEYS) {
    const value = env[key];
    if (typeof value === "string" && value.length > 0) {
      out[key] = value;
    }
  }
  return out;
}

export class WebContainer extends Container<Env> {
  defaultPort = CONTAINER_PORT;
  // The */4 cron keeps every instance under this during the school-hours
  // window, so inside the window none of them sleeps. The margin is there so
  // one missed cron does not cost a real user a cold start. Outside the window
  // this is exactly what is meant to fire: 20 minutes after the last visitor,
  // the instance stops and stops billing.
  sleepAfter = "20m";

  constructor(ctx: ContainerCtx, env: Env) {
    super(ctx, env);
    this.envVars = nodeEnv(env);
  }

  override onStart() {
    console.log("web container started");
  }

  override onStop(params: { exitCode: number; reason: string }) {
    console.log("web container stopped", params.exitCode, params.reason);
  }

  override onError(error: unknown) {
    console.error("web container error", error);
    return new Response("upstream error", { status: 502 });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Edge-level liveness. Answers without waking the container, so an uptime
    // check pointed here does not itself keep the thing warm and bill you.
    if (url.pathname === "/__edge/ping") {
      return new Response("pong", { status: 200 });
    }

    // Custom domains accept plain HTTP too, and nothing upstream upgrades it.
    // Only the public hosts are redirected, so `wrangler dev` on localhost works.
    if (url.protocol === "http:" && PUBLIC_HOSTS.has(url.hostname)) {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 301);
    }

    if (RETIRED_BLOG_POSTS.has(url.pathname)) {
      return Response.redirect(`${url.origin}/blog`, 301);
    }
    if (isBlogPath(url.pathname) && !LOCAL_BLOG_POSTS.has(url.pathname)) {
      return proxyBlog(request, url);
    }

    // Random rather than round robin: there is no shared counter to keep at
    // the edge, and with a handful of instances the difference does not show.
    // The ids are written out here rather than left to getRandom(), which
    // names them "instance-N" internally - the keep-warm cron below has to
    // address the same objects, and that is not a detail to infer from a
    // library's implementation.
    const id = INSTANCE_IDS[Math.floor(Math.random() * INSTANCE_IDS.length)];
    return getContainer(env.WEB_CONTAINER, id).fetch(request);
  },

  /**
   * Keep-warm. No jobs - Next has nothing scheduled.
   *
   * Only fires inside the school-hours window; see triggers.crons in
   * wrangler.jsonc. Outside it the container is allowed to sleep, which is the
   * point.
   */
  async scheduled(
    _event: ScheduledController,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<void> {
    // Every instance, not just the first. getRandom() will hand a real user
    // any of them, so warming one would leave the other two to cold start in
    // front of whoever drew them.
    ctx.waitUntil(
      // allSettled, not all: one instance that will not come up must not stop
      // the other two being warmed, and it must not disappear into a single
      // rejected promise either.
      Promise.allSettled(
        INSTANCE_IDS.map(async (id) => {
          const container = getContainer(env.WEB_CONTAINER, id);
          // "/" rather than a dedicated endpoint: it exercises the real render
          // path, so a container that booted but cannot serve a page shows up
          // in the cron logs instead of at the next user.
          const res = await container.fetch(
            new Request("https://container/", { headers: { "x-warmup": "1" } }),
          );
          // Drain so the connection closes cleanly.
          await res.text();
          if (res.status >= 500) {
            console.error(`warmup ${id} got ${res.status}`);
          }
        }),
      ).then((results) => {
        results.forEach((result, i) => {
          if (result.status === "rejected") {
            console.error(`warmup ${INSTANCE_IDS[i]} failed`, result.reason);
          }
        });
      }),
    );
  },
};
