// CorporateProfile.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProfileListingCard } from '../../components/Profile/ProfileListingCard';
import { ProfileStatBox } from '../../components/Profile/ProfileStatBox';
import { ProfileTabs } from '../../components/Profile/ProfileTabs';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { getProducts, getUserProfile, type Product, type UserProfile as UserProfileType } from '../../services/api';
import './CorporateProfile.css';

export const CorporateProfile: React.FC = () => {
  const [activeTab, setActiveTab] = useState('vitrin');
  const [profile, setProfile] = useState<UserProfileType | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCorporateProfile = async () => {
      try {
        const storedUserId = Number(localStorage.getItem('user_id'));
        if (!storedUserId) {
          setError('Kurumsal profil bilgilerini görmek için giriş yapın.');
          return;
        }

        const [profileData, productsData] = await Promise.all([
          getUserProfile(storedUserId),
          getProducts()
        ]);

        setProfile(profileData);
        setProducts(productsData.filter((product) => product.user_id === profileData.id && product.is_active));
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Mağaza bilgileri yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };

    void loadCorporateProfile();
  }, []);

  const tabs = [
    { id: 'vitrin', label: 'Vitrin İlanları' },
    { id: 'hakkinda', label: 'Hakkımızda & Politikalar' },
    { id: 'yorumlar', label: 'Değerlendirmeler' }
  ];
  const isOwnStore = Number(localStorage.getItem('user_id')) === profile?.id;
  const availableStock = products.reduce((total, product) => total + Math.max(product.stock_count, 0), 0);

  if (loading) return <div className="corp-profile__loading">Mağaza yükleniyor...</div>;
  if (error || !profile) return <div className="corp-profile__error">{error || 'Mağaza bulunamadı.'}</div>;

  return (
    <main className="corp-profile">
      <section className="corp-profile__banner" aria-label="Mağaza kapağı">
        {profile.banner_url ? (
          <img className="corp-profile__banner-image" src={profile.banner_url} alt="" />
        ) : (
          <div className="corp-profile__banner-fallback" aria-label="Mağaza kapağı eklenmemiş">
            <span>Kapak görseli eklenmemiş</span>
          </div>
        )}
      </section>

      <header className="corp-profile__header">
        <div className="corp-profile__avatar-wrapper">
          <Avatar
            src={profile.avatar_url || undefined}
            alt={profile.full_name}
            size="lg"
            fallback={profile.full_name ? profile.full_name.slice(0, 2).toUpperCase() : 'PC'}
          />
        </div>
        
        <div className="corp-profile__info">
          <h1 className="corp-profile__name">
            {profile.full_name}
            <Badge variant="info">Kurumsal Mağaza</Badge>
          </h1>
          <p className="corp-profile__meta">
            @{profile.username} · {profile.bio || 'ReMarket kurumsal satıcısı'}
          </p>
        </div>
        
        <div className="corp-profile__actions">
          {isOwnStore ? (
            <Link className="corp-profile__manage-link" to="/store-management">Mağazayı yönet <span aria-hidden="true">→</span></Link>
          ) : (
            <Link className="corp-profile__message-link btn-outline" to={`/messages?recipient=${profile.id}`}>
              Mesaj Gönder
            </Link>
          )}
        </div>
      </header>

      <section className="corp-profile__stats">
        <ProfileStatBox label="Aktif ilan" value={products.length} highlight />
        <ProfileStatBox label="Yayındaki stok" value={availableStock} />
        <ProfileStatBox
          label="Üyelik yılı"
          value={profile.created_at ? new Date(profile.created_at).getFullYear() : '—'}
        />
        <ProfileStatBox label="Hesap türü" value="Kurumsal" />
      </section>

      <section className="corp-profile__content">
        <div className="corp-profile__tabs">
          <ProfileTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        <div className="corp-profile__layout">
          <div className="corp-profile__tab-body">
            {activeTab === 'vitrin' && (
              <>
                <div className="corp-profile__section-heading">
                  <div>
                    <span className="corp-profile__section-kicker">Mağaza vitrini</span>
                    <h2>Öne çıkan ilanlar</h2>
                  </div>
                  <span className="corp-profile__result-count">{products.length} ürün</span>
                </div>
                <div className="corp-profile__grid">
                  {products.length > 0 ? (
                    products.map((product) => (
                      <ProfileListingCard key={product.id} listing={product} />
                    ))
                  ) : (
                    <p className="corp-profile__empty">Bu mağazaya ait aktif ilan bulunmuyor.</p>
                  )}
                </div>
              </>
            )}
            {activeTab === 'hakkinda' && (
              <div className="corp-profile__panel">
                <span className="corp-profile__section-kicker">Mağaza bilgileri</span>
                <h2>Mağaza hakkında</h2>
                <p>{profile.bio || 'Bu mağaza henüz açıklama eklememiş.'}</p>
                {isOwnStore && (
                  <Link className="corp-profile__panel-link" to="/store-management">
                    Mağaza açıklamasını düzenle <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            )}
            {activeTab === 'yorumlar' && (
              <div className="corp-profile__panel">
                <span className="corp-profile__section-kicker">Müşteri deneyimi</span>
                <h2>Satıcı Değerlendirmeleri</h2>
                <p>Henüz mağazaya ait değerlendirme bulunmuyor.</p>
              </div>
            )}
          </div>

          <aside className="corp-profile__sidebar" aria-label="Mağaza bağlantıları">
            <div className="corp-profile__service-card">
              <span className="corp-profile__service-icon">▦</span>
              <div>
                <strong>Mağaza vitrini</strong>
                <p>{products.length} aktif ilan</p>
              </div>
            </div>
            <div className="corp-profile__service-card">
              <span className="corp-profile__service-icon">✉</span>
              <div>
                <strong>Mağazaya ulaş</strong>
                <p>İlan hakkında mesaj gönder</p>
              </div>
              {!isOwnStore && <Link className="corp-profile__service-link" to={`/messages?recipient=${profile.id}`}>Mesaj gönder</Link>}
            </div>
            <div className="corp-profile__service-card">
              <span className="corp-profile__service-icon">↗</span>
              <div>
                <strong>{isOwnStore ? 'Mağaza araçları' : 'Piyasa'}</strong>
                <p>{isOwnStore ? 'İlanlarını ve vitrini yönet' : 'Diğer ürünleri keşfet'}</p>
              </div>
              <Link className="corp-profile__service-link" to={isOwnStore ? '/store-management' : '/marketplace'}>
                {isOwnStore ? 'Yönet' : 'Keşfet'}
              </Link>
            </div>
          </aside>
        </div>
      </section>

    </main>
  );
};