// Products.jsx
import React, { useMemo, useState, useEffect } from 'react';
import { ProductCard } from '../components';
import styles from './pagesStyles/products.module.css';
import { useGetFoodsQuery } from '../redux/foodApi';
import { useAdminSearch } from '../context/AdminSearchContext';

const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

const Products = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const { query } = useAdminSearch();
  const hasQuery = !!query?.trim();

  useEffect(() => {
    setPage(1);
  }, [query]);

  const fetchLimit = hasQuery ? 1000 : limit;

  const queryArgs = useMemo(
    () => ({
      page: 1,
      limit: fetchLimit,
      sort: '-createdAt',
    }),
    [fetchLimit]
  );

  const { data, isLoading, isFetching, isError, error } = useGetFoodsQuery(queryArgs);

  const allItems = data?.items || [];

  const filteredItems = useMemo(() => {
    if (!hasQuery) return allItems;
    const q = query.trim().toLowerCase();
    return allItems.filter((p) => {
      const fields = [
        p?.name,
        p?.description,
        p?.category,
        typeof p?.price === 'number' ? String(p.price) : p?.price,
        typeof p?.avgPrepTime === 'number' ? String(p.avgPrepTime) : p?.avgPrepTime,
      ];
      return fields.some((v) => (v ?? '').toString().toLowerCase().includes(q));
    });
  }, [allItems, hasQuery, query]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const currentPage = Math.min(page, totalPages);
  const startIdx = (currentPage - 1) * limit;
  const pageItems = filteredItems.slice(startIdx, startIdx + limit);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const windowSize = 5;
  const start = Math.max(1, currentPage - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize - 1);
  const pagesToShow = range(start, end);

  return (
    <div className={styles.productsPage}>
      <div className={styles.headerBar}>
        <h1>Products</h1>

        <div className={styles.controls}>
          <label className={styles.pageSize}>
            Per page:
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={6}>6</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
            </select>
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.stateBox}><p>Loading products…</p></div>
      ) : isError ? (
        <div className={styles.stateBox}>
          <p style={{ color: 'crimson' }}>{error?.data?.error || 'Failed to load products'}</p>
        </div>
      ) : (
        <>
          <section className={styles.cardContainer} aria-busy={isFetching}>
            {pageItems.length === 0 ? (
              <p>No products found.</p>
            ) : (
              pageItems.map((prod) => <ProductCard key={prod._id} product={prod} />)
            )}
          </section>

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Pagination">
              <button
                className={styles.pagerBtn}
                disabled={!canPrev}
                onClick={() => setPage(1)}
              >
                « First
              </button>
              <button
                className={styles.pagerBtn}
                disabled={!canPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ‹ Prev
              </button>

              <ul className={styles.pageList}>
                {pagesToShow.map((p) => (
                  <li key={p}>
                    <button
                      className={`${styles.pageBtn} ${p === currentPage ? styles.activePage : ''}`}
                      aria-current={p === currentPage ? 'page' : undefined}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  </li>
                ))}
              </ul>

              <button
                className={styles.pagerBtn}
                disabled={!canNext}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next ›
              </button>
              <button
                className={styles.pagerBtn}
                disabled={!canNext}
                onClick={() => setPage(totalPages)}
              >
                Last »
              </button>
            </nav>
          )}

          <div className={styles.paginationInfo}>
            Page {currentPage} of {totalPages} — {totalItems} items
          </div>
        </>
      )}
    </div>
  );
};

export default Products;
