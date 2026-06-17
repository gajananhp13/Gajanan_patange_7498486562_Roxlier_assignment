import { useQuery } from "@tanstack/react-query";
import { Star, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../api/client";
import { SortButton } from "../components/SortButton";
import { EmptyState, LoadingState } from "../components/ui/Status";
import type { OwnerDashboard } from "../types/api";

type RatingRow = NonNullable<OwnerDashboard>["ratings"][number];
type RatingSort = "name" | "email" | "address" | "rating";
type SortOrder = "asc" | "desc";

function sortRatings(ratings: RatingRow[], sortBy: RatingSort, sortOrder: SortOrder): RatingRow[] {
  return [...ratings].sort((a, b) => {
    let valA: string | number;
    let valB: string | number;

    if (sortBy === "rating") {
      valA = a.value;
      valB = b.value;
    } else {
      valA = a.user[sortBy].toLowerCase();
      valB = b.user[sortBy].toLowerCase();
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });
}

export function OwnerDashboardPage() {
  const [sortBy, setSortBy] = useState<RatingSort>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

  const dashboardQuery = useQuery({
    queryKey: ["owner-dashboard"],
    queryFn: api.ownerDashboard
  });

  const store = dashboardQuery.data?.store;

  const sortedRatings = useMemo(
    () => (store ? sortRatings(store.ratings, sortBy, sortOrder) : []),
    [store, sortBy, sortOrder]
  );

  function toggleSort(field: RatingSort) {
    setSortBy(field);
    setSortOrder((current) => (sortBy === field && current === "asc" ? "desc" : "asc"));
  }

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Store Owner</span>
          <h2>{store?.name ?? "Store dashboard"}</h2>
        </div>
      </div>

      {dashboardQuery.isLoading ? (
        <LoadingState />
      ) : !store ? (
        <EmptyState label="No store is assigned to your owner account yet." />
      ) : (
        <>
          <div className="stats-grid">
            <article className="stat-card">
              <span>
                <Star size={22} />
              </span>
              <div>
                <strong>{store.averageRating.toFixed(2)}</strong>
                <small>Average rating</small>
              </div>
            </article>
            <article className="stat-card">
              <span>
                <Users size={22} />
              </span>
              <div>
                <strong>{store.ratingCount}</strong>
                <small>Submitted ratings</small>
              </div>
            </article>
          </div>

          <div className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Raters</span>
                <h3>Users who rated this store</h3>
              </div>
            </div>

            {store.ratings.length ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <SortButton field="name" current={sortBy} direction={sortOrder} onSort={toggleSort}>
                          Name
                        </SortButton>
                      </th>
                      <th>
                        <SortButton field="email" current={sortBy} direction={sortOrder} onSort={toggleSort}>
                          Email
                        </SortButton>
                      </th>
                      <th>
                        <SortButton field="address" current={sortBy} direction={sortOrder} onSort={toggleSort}>
                          Address
                        </SortButton>
                      </th>
                      <th>
                        <SortButton field="rating" current={sortBy} direction={sortOrder} onSort={toggleSort}>
                          Rating
                        </SortButton>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedRatings.map((rating) => (
                      <tr key={rating.id}>
                        <td>{rating.user.name}</td>
                        <td>{rating.user.email}</td>
                        <td>{rating.user.address}</td>
                        <td>{rating.value} / 5</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState label="No users have rated this store yet." />
            )}
          </div>
        </>
      )}
    </section>
  );
}
