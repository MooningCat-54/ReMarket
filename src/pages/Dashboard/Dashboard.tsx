import React, { useEffect, useState } from 'react';
import './Dashboard.css';

import { DashWidgets } from '../../components/Dashboard/DashWidgets';
import { MainFeed } from '../../components/Dashboard/MainFeed';
import { Sidebar } from '../../components/Dashboard/Sidebar';
import {
  deleteProduct,
  getProducts,
  getPurchaseRequests,
  updateProduct,
  updatePurchaseRequestStatus,
  type Product,
  type PurchaseRequest,
} from '../../services/api';

export const Dashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [managementError, setManagementError] = useState<string | null>(null);
  const [pendingProductId, setPendingProductId] = useState<number | null>(null);
  const [pendingRequestId, setPendingRequestId] = useState<number | null>(null);

  const storedUserId = Number(localStorage.getItem('user_id'));

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (fetchError) {
        console.error('Dashboard verileri çekilirken hata oluştu:', fetchError);
        setError(fetchError instanceof Error ? fetchError.message : 'Dashboard verileri yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };

    void fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchPurchaseRequests = async () => {
      if (!Number.isInteger(storedUserId) || storedUserId < 1) {
        setRequestsLoading(false);
        return;
      }
      try {
        setPurchaseRequests(await getPurchaseRequests(storedUserId));
      } catch (fetchError) {
        setRequestsError(fetchError instanceof Error ? fetchError.message : 'Alım talepleri yüklenemedi.');
      } finally {
        setRequestsLoading(false);
      }
    };

    void fetchPurchaseRequests();
  }, [storedUserId]);

  const handleToggleActive = async (product: Product) => {
    setManagementError(null);
    setPendingProductId(product.id);
    try {
      const updatedProduct = await updateProduct(product.id, { is_active: !product.is_active });
      setProducts((current) => current.map((item) => item.id === updatedProduct.id ? updatedProduct : item));
    } catch (actionError) {
      setManagementError(actionError instanceof Error ? actionError.message : 'İlan durumu güncellenemedi.');
    } finally {
      setPendingProductId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    setManagementError(null);
    setPendingProductId(product.id);
    try {
      await deleteProduct(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
    } catch (actionError) {
      setManagementError(actionError instanceof Error ? actionError.message : 'İlan silinemedi.');
    } finally {
      setPendingProductId(null);
    }
  };

  const handleTogglePurchaseRequest = async (request: PurchaseRequest) => {
    setManagementError(null);
    setPendingRequestId(request.id);
    try {
      const updatedRequest = await updatePurchaseRequestStatus(request.id, storedUserId, !request.is_active);
      setPurchaseRequests((current) => current.map((item) => item.id === updatedRequest.id ? updatedRequest : item));
    } catch (actionError) {
      setManagementError(actionError instanceof Error ? actionError.message : 'Talep durumu güncellenemedi.');
    } finally {
      setPendingRequestId(null);
    }
  };

  const userProducts = products.filter((product) => product.user_id === storedUserId);
  let favoriteIds: unknown = [];
  try {
    favoriteIds = JSON.parse(localStorage.getItem('remarket_favorites') || '[]');
  } catch (storageError) {
    console.warn('Favoriler okunamadı:', storageError);
  }
  const favoriteProducts = Array.isArray(favoriteIds)
    ? products.filter((product) => favoriteIds.includes(product.id))
    : [];

  return (
    <div className="dashboard-layout">
      <Sidebar
        listingCount={userProducts.length}
        favoriteCount={favoriteProducts.length}
      />

      <div className="dash-main-wrapper">
        <div className="dash-content-grid">
          <MainFeed
            products={products}
            userProducts={userProducts}
            purchaseRequests={purchaseRequests}
            favoriteProducts={favoriteProducts}
            loading={loading}
            requestsLoading={requestsLoading}
            requestsError={requestsError}
            error={error}
            managementError={managementError}
            pendingProductId={pendingProductId}
            pendingRequestId={pendingRequestId}
            onToggleActive={handleToggleActive}
            onDelete={handleDelete}
            onTogglePurchaseRequest={handleTogglePurchaseRequest}
          />
          <DashWidgets
            products={products.filter((product) => product.user_id !== storedUserId)}
            loading={loading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
};