// MainFeed.tsx
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { Product, PurchaseRequest } from "../../services/api";
import { ActionBox } from "./ActionBox";
import { DashCard } from "./DashCard";
import { PurchaseRequestCard } from "../Marketplace/PurchaseRequestCard";
import { usePublicProfile } from "../Profile/usePublicProfile";
import "./MainFeed.css";

interface MainFeedProps {
  products: Product[];
  userProducts: Product[];
  purchaseRequests: PurchaseRequest[];
  favoriteProducts: Product[];
  loading: boolean;
  requestsLoading: boolean;
  requestsError: string | null;
  error: string | null;
  managementError: string | null;
  pendingProductId: number | null;
  pendingRequestId: number | null;
  onToggleActive: (product: Product) => void;
  onDelete: (product: Product) => void;
  onTogglePurchaseRequest: (request: PurchaseRequest) => void;
}

type ListingFilter = 'all' | 'active' | 'paused';

export const MainFeed: React.FC<MainFeedProps> = ({
  products,
  userProducts,
  purchaseRequests,
  favoriteProducts,
  loading,
  requestsLoading,
  requestsError,
  error,
  managementError,
  pendingProductId,
  pendingRequestId,
  onToggleActive,
  onDelete,
  onTogglePurchaseRequest,
}) => {
    const storedUserId = Number(localStorage.getItem('user_id'));
    const { profile } = usePublicProfile(Number.isInteger(storedUserId) && storedUserId > 0 ? storedUserId : null);
    const userName = profile?.full_name?.trim() || profile?.username?.trim()
      || localStorage.getItem('user_name')?.trim() || 'Kullanıcı';
    const [listingFilter, setListingFilter] = useState<ListingFilter>('all');
    const marketplaceProducts = products.filter((product) => product.user_id !== Number(localStorage.getItem('user_id')) && product.is_active);
    const activeListingsCount = userProducts.filter((product) => product.is_active).length;
    const pausedListingsCount = userProducts.length - activeListingsCount;
    const visibleUserProducts = useMemo(() => userProducts.filter((product) => {
      if (listingFilter === 'active') return product.is_active;
      if (listingFilter === 'paused') return !product.is_active;
      return true;
    }), [listingFilter, userProducts]);

    return (
        <main className="main-feed">
            <header className="main-feed__welcome">
              <div>
                <span className="main-feed__eyebrow">Kişisel panelin</span>
                <h1>Hoş geldin, {userName}!</h1>
                <p>İlanlarını ve takip ettiklerini tek yerden yönet.</p>
              </div>
            </header>

            <ActionBox />

            <section className="main-feed__overview" aria-label="Hesap özeti">
              <a className="main-feed__overview-card" href="#my-listings">
                <span>İlanlarım</span>
                <strong>{loading ? '—' : activeListingsCount}</strong>
                <small>Aktif ilan</small>
              </a>
              <a className="main-feed__overview-card" href="#favorites">
                <span>Favorilerim</span>
                <strong>{loading ? '—' : favoriteProducts.length}</strong>
                <small>Takip ettiğin ürün</small>
              </a>
              <a className="main-feed__overview-card" href="#marketplace">
                <span>Piyasa</span>
                <strong>{loading ? '—' : marketplaceProducts.length}</strong>
                <small>Keşfedilecek ilan</small>
              </a>
            </section>

            {error && (
              <div className="main-feed__error" role="alert">
                İlanlar yüklenemedi: {error}
              </div>
            )}

            <section className="main-feed__section" id="my-listings">
              <div className="main-feed__header">
                <div>
                  <span className="main-feed__section-kicker">Hesabın</span>
                  <h2 className="main-feed__title">İlanlarım <span>({userProducts.length})</span></h2>
                </div>
                <Link className="main-feed__view-all" to="/create">Yeni ilan <span>+</span></Link>
              </div>
              <div className="main-feed__listing-toolbar">
                <div className="main-feed__listing-filters" role="group" aria-label="İlanları duruma göre filtrele">
                  <button
                    className={`main-feed__listing-filter${listingFilter === 'all' ? ' main-feed__listing-filter--active' : ''}`}
                    type="button"
                    aria-pressed={listingFilter === 'all'}
                    onClick={() => setListingFilter('all')}
                  >
                    Tümü <span>{userProducts.length}</span>
                  </button>
                  <button
                    className={`main-feed__listing-filter${listingFilter === 'active' ? ' main-feed__listing-filter--active' : ''}`}
                    type="button"
                    aria-pressed={listingFilter === 'active'}
                    onClick={() => setListingFilter('active')}
                  >
                    Yayında <span>{activeListingsCount}</span>
                  </button>
                  <button
                    className={`main-feed__listing-filter${listingFilter === 'paused' ? ' main-feed__listing-filter--active' : ''}`}
                    type="button"
                    aria-pressed={listingFilter === 'paused'}
                    onClick={() => setListingFilter('paused')}
                  >
                    Duraklatıldı <span>{pausedListingsCount}</span>
                  </button>
                </div>
                <span className="main-feed__listing-summary">
                  {activeListingsCount} yayında · {pausedListingsCount} duraklatıldı
                </span>
              </div>
              {managementError && <p className="main-feed__error" role="alert">{managementError}</p>}
              <div className="main-feed__list">
                {loading ? (
                  <p className="main-feed__message">İlanların yükleniyor...</p>
                ) : error ? (
                  <p className="main-feed__message">İlanların şu anda yüklenemedi.</p>
                ) : visibleUserProducts.length > 0 ? (
                  visibleUserProducts.map((product) => (
                    <DashCard
                      key={product.id}
                      product={product}
                      isOwner
                      actionPending={pendingProductId === product.id}
                      actionsDisabled={pendingProductId !== null}
                      onToggleActive={onToggleActive}
                      onDelete={onDelete}
                    />
                  ))
                ) : (
                  <div className="main-feed__empty">
                    <strong>
                      {userProducts.length === 0
                        ? 'Henüz bir ilan veya talebin yok.'
                        : listingFilter === 'active'
                          ? 'Yayında ilan bulunmuyor.'
                          : 'Duraklatılmış ilan bulunmuyor.'}
                    </strong>
                    <p>
                      {userProducts.length === 0
                        ? 'İlk ilanını oluşturarak alıcılarla buluşmaya başla.'
                        : 'Diğer ilan durumlarını görmek için filtreyi değiştirebilirsin.'}
                    </p>
                    {userProducts.length === 0 && (
                      <Link className="main-feed__empty-link" to="/create">İlan oluştur <span>→</span></Link>
                    )}
                  </div>
                )}
              </div>
            </section>

            <section className="main-feed__section" id="my-purchase-requests">
              <div className="main-feed__header">
                <div>
                  <span className="main-feed__section-kicker">Satın alma</span>
                  <h2 className="main-feed__title">Alım taleplerim <span>({purchaseRequests.length})</span></h2>
                </div>
                <Link className="main-feed__view-all" to="/create?type=request">Yeni talep <span>+</span></Link>
              </div>
              {requestsError && <p className="main-feed__error" role="alert">Alım talepleri yüklenemedi: {requestsError}</p>}
              <div className="main-feed__list">
                {requestsLoading ? (
                  <p className="main-feed__message">Alım taleplerin yükleniyor...</p>
                ) : requestsError ? (
                  <p className="main-feed__message">Alım taleplerin şu anda yüklenemedi.</p>
                ) : purchaseRequests.length > 0 ? (
                  purchaseRequests.map((request) => (
                    <div className="main-feed__request-item" key={request.id}>
                      <PurchaseRequestCard request={request} />
                      <div className="main-feed__request-management">
                        <span className={`main-feed__request-status${request.is_active ? '' : ' main-feed__request-status--paused'}`}>
                          {request.is_active ? 'Yayında' : 'Duraklatıldı'}
                        </span>
                        <button
                          className="main-feed__request-toggle"
                          type="button"
                          disabled={pendingRequestId !== null}
                          onClick={() => onTogglePurchaseRequest(request)}
                        >
                          {pendingRequestId === request.id
                            ? 'Güncelleniyor...'
                            : request.is_active ? 'Talebi duraklat' : 'Yeniden yayınla'}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="main-feed__empty">
                    <strong>Henüz bir alım talebin yok.</strong>
                    <p>Aradığın ürünü paylaşarak satıcıların sana teklif sunmasını sağlayabilirsin.</p>
                    <Link className="main-feed__empty-link" to="/create?type=request">Alım talebi oluştur <span>→</span></Link>
                  </div>
                )}
              </div>
            </section>

            <section className="main-feed__section" id="favorites">
              <div className="main-feed__header">
                <div>
                  <span className="main-feed__section-kicker">Kaydettiklerin</span>
                  <h2 className="main-feed__title">Favorilerim <span>({favoriteProducts.length})</span></h2>
                </div>
              </div>
              <div className="main-feed__list">
                {loading ? (
                  <p className="main-feed__message">Favorilerin yükleniyor...</p>
                ) : error ? (
                  <p className="main-feed__message">Favorilerin şu anda yüklenemedi.</p>
                ) : favoriteProducts.length > 0 ? (
                  favoriteProducts.map((product) => (
                    <DashCard key={product.id} product={product} />
                  ))
                ) : (
                  <div className="main-feed__empty">
                    <strong>Henüz favori ürünün yok.</strong>
                    <p>Piyasada ilgini çeken ürünleri favorilerine ekleyebilirsin.</p>
                    <Link className="main-feed__empty-link" to="/marketplace">Piyasayı keşfet <span>→</span></Link>
                  </div>
                )}
              </div>
            </section>

            <section className="main-feed__section" id="marketplace">
            <div className="main-feed__header">
              <div>
                <span className="main-feed__section-kicker">Piyasadan</span>
                <h2 className="main-feed__title">
                  İlgini Çekebilecek İlanlar <span>({marketplaceProducts.length})</span>
                </h2>
              </div>
              <Link className="main-feed__view-all" to="/marketplace">Tümünü gör <span>→</span></Link>
            </div>
            <div className="main-feed__list">
                {loading ? (
                    <p className="main-feed__message">Piyasa ilanları yükleniyor...</p>
                ) : error ? (
                    <p className="main-feed__message">Piyasa ilanları şu anda yüklenemedi.</p>
                ) : marketplaceProducts.length > 0 ? (
                    marketplaceProducts.slice(0, 5).map((product) => (
                        <DashCard key={product.id} product={product} />
                    ))
                ) : (
                    <p className="main-feed__message">Şu anda keşfedilecek başka ilan yok.</p>
                )}
            </div>
            </section>
        </main>
    );
};