"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { translations, type Language } from "@/lib/translations";
import styles from "./admin.module.css";

type AdminBusiness = {
  id: string;
  name: string;
  category: string;
  city: string;
  owner: { name: string; email: string } | null;
};

type DashboardData = {
  stats: {
    users: number;
    businesses: number;
    assets: number;
  };
  businesses: AdminBusiness[];
};

function currentLanguage(): Language {
  return window.localStorage.getItem("ndangira-language") === "rw" ? "rw" : "en";
}

export function AdminDashboard() {
  const [language, setLanguage] = useState<Language>("en");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const t = translations[language];

  useEffect(() => {
    let active = true;
    const updateLanguage = () => setLanguage(currentLanguage());
    updateLanguage();
    window.addEventListener("storage", updateLanguage);
    window.addEventListener("ndangira-preferences-change", updateLanguage);

    fetch("/api/admin/dashboard")
      .then(async (response) => {
        const data = (await response.json()) as DashboardData & { error?: string };
        if (!response.ok) throw new Error(data.error ?? "ADMIN_DASHBOARD_UNAVAILABLE");
        if (active) setDashboard(data);
      })
      .catch((cause: unknown) => {
        console.error("Could not load the admin dashboard.", cause);
        if (active) setError("ADMIN_DASHBOARD_UNAVAILABLE");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      window.removeEventListener("storage", updateLanguage);
      window.removeEventListener("ndangira-preferences-change", updateLanguage);
    };
  }, []);

  async function deleteBusiness(business: AdminBusiness) {
    if (!window.confirm(t.confirmDeleteBusiness.replace("{name}", business.name))) return;

    setDeletingId(business.id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/businesses/${business.id}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "BUSINESS_DELETE_UNAVAILABLE");

      setDashboard((current) =>
        current
          ? {
              stats: {
                ...current.stats,
                businesses: Math.max(0, current.stats.businesses - 1),
              },
              businesses: current.businesses.filter((entry) => entry.id !== business.id),
            }
          : current,
      );
      setNotice("BUSINESS_DELETE_SUCCESS");
    } catch (cause) {
      console.error("Could not delete the business from the admin dashboard.", cause);
      setError(
        cause instanceof Error && cause.message === "BUSINESS_NOT_FOUND"
          ? "BUSINESS_NOT_FOUND"
          : "BUSINESS_DELETE_UNAVAILABLE",
      );
    } finally {
      setDeletingId("");
    }
  }

  const dashboardError =
    error === "BUSINESS_NOT_FOUND"
      ? t.businessDeleteNotFound
      : error === "BUSINESS_DELETE_UNAVAILABLE"
        ? t.businessDeleteUnavailable
        : t.dashboardError;

  return (
    <main className={styles.adminPage}>
      <header className={styles.header}>
        <Link href="/" className={styles.backLink}>← {t.backToExplore}</Link>
        <span className={styles.brand}>NDANGIRA <span>/ ADMIN</span></span>
      </header>

      <section className={styles.intro}>
        <span className={styles.eyebrow}>NDANGIRA · ADMINISTRATION</span>
        <h1>{t.adminDashboardTitle}</h1>
        <p>{t.adminDashboardSubtitle}</p>
      </section>

      {notice && <p className={styles.successNotice} role="status">{t.businessDeleteSuccess}</p>}
      {error && <p className={styles.errorNotice} role="alert">{dashboardError}</p>}
      {isLoading && <p className={styles.loading} role="status">{t.dashboardLoading}</p>}
      {!isLoading && !error && dashboard && (
        <>
          <section className={styles.statsGrid} aria-label={t.adminDashboardTitle}>
            <article className={styles.statCard}>
              <span>{t.dashboardUsers}</span>
              <strong>{dashboard.stats.users.toLocaleString()}</strong>
            </article>
            <article className={styles.statCard}>
              <span>{t.dashboardBusinesses}</span>
              <strong>{dashboard.stats.businesses.toLocaleString()}</strong>
            </article>
            <article className={styles.statCard}>
              <span>{t.dashboardAssets}</span>
              <strong>{dashboard.stats.assets.toLocaleString()}</strong>
            </article>
          </section>

          <section className={styles.listingsSection}>
            <div className={styles.listingsHeading}>
              <div>
                <span className={styles.eyebrow}>MANAGE DIRECTORY</span>
                <h2>{t.dashboardLatestBusinesses}</h2>
              </div>
              <span className={styles.totalCount}>
                {dashboard.stats.businesses.toLocaleString()} {t.dashboardBusinesses.toLowerCase()}
              </span>
            </div>

            {dashboard.businesses.length === 0 ? (
              <p className={styles.emptyState}>{t.dashboardNoBusinesses}</p>
            ) : (
              <div className={styles.tableScroller}>
                <table>
                  <thead>
                    <tr>
                      <th>{t.dashboardBusiness}</th>
                      <th>{t.dashboardCategory}</th>
                      <th>{t.dashboardCity}</th>
                      <th>{t.dashboardOwner}</th>
                      <th><span className={styles.visuallyHidden}>{t.deleteBusiness}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.businesses.map((business) => (
                      <tr key={business.id}>
                        <td className={styles.businessName}>{business.name}</td>
                        <td>{business.category}</td>
                        <td>{business.city}</td>
                        <td>
                          {business.owner ? (
                            <span className={styles.ownerDetails}>
                              <strong>{business.owner.name}</strong>
                              <span>{business.owner.email}</span>
                            </span>
                          ) : t.dashboardNoOwner}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={styles.deleteButton}
                            disabled={deletingId === business.id}
                            onClick={() => void deleteBusiness(business)}
                          >
                            {deletingId === business.id ? t.deletingBusiness : t.deleteBusiness}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
