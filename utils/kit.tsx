import React from "react";
import { useTranslation } from "react-i18next";

const ParentResourcesForm = () => {
  const { t } = useTranslation("pages");
  return (
    <section className="bg-white py-12 lg:py-16">
      <div className="container mx-auto px-4">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-lg md:grid-cols-2">
          
          {/* Left side */}
          <div className="bg-background p-6 md:p-8">
            <span className="mb-3 inline-block rounded-full bg-mainColor/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-mainColor">
              {t("parentKit.badge")}
            </span>

            <h2 className="mb-3 text-3xl font-bold leading-tight text-gray-900">
              {t("parentKit.title")}
            </h2>

            <p className="mb-5 leading-relaxed text-gray-600">
              {t("parentKit.body")}
            </p>

            {/* Fixed image height */}
<div className="h-64 w-full overflow-hidden rounded-2xl">
  <img
    src="https://embed.filekitcdn.com/e/hXH9VND4ctGmzYvAZJZkxm/fHCtak1ifDRFF6WgMRkoBo"
    alt={t("parentKit.imageAlt")}
    className="h-full w-full object-cover object-center"
  />
</div>
          </div>

          {/* Right side */}
          <div className="flex items-center p-6 md:p-8">
            <div className="w-full">
              <h3 className="mb-3 text-2xl font-bold text-gray-900">
                {t("parentKit.formTitle")}
              </h3>

              <p className="mb-6 text-gray-600">
                {t("parentKit.formBody")}
              </p>

              <form
                action="https://app.kit.com/forms/10003442/subscriptions"
                method="post"
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="parent-email"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    {t("parentKit.emailLabel")}
                  </label>

                  <input
                    id="parent-email"
                    name="email_address"
                    type="email"
                    required
                    placeholder={t("parentKit.emailPlaceholder")}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-mainColor focus:ring-2 focus:ring-mainColor/20"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-mainRed px-6 py-3 font-bold text-white transition hover:opacity-90"
                >
                  {t("parentKit.submit")}
                </button>

                <p className="text-center text-xs text-gray-500">
                  {t("parentKit.privacy")}
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ParentResourcesForm;