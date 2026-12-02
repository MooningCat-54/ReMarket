const API_URL = "http://localhost:8000";

async function createApiError(response: Response, fallback: string): Promise<Error> {
  let detail = '';
  const body = await response.text();

  if (body) {
    try {
      const payload: unknown = JSON.parse(body);
      if (payload && typeof payload === 'object' && 'detail' in payload) {
        const value = payload.detail;
        detail = typeof value === 'string' ? value : JSON.stringify(value);
      } else if (payload && typeof payload === 'object' && 'message' in payload) {
        const value = payload.message;
        detail = typeof value === 'string' ? value : JSON.stringify(value);
      }
    } catch {
      detail = body;
    }
  }

  const statusText = `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`;
  return new Error(`${statusText}: ${detail || fallback}`);
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  is_corporate?: boolean;
  privacy_notice_acknowledged: boolean;
  marketing_consent?: boolean;
}

export interface AuthResponse {
  message: string;
  user_id: number;
  name: string;
  email: string;
  is_corporate?: boolean;
}

export interface ProductCreateData {
  user_id: number;
  title: string;
  content: string;
  category: string;
  start_price: number;
  condition?: 'new' | 'used_good' | 'used_fair' | null;
  stock_count?: number;
  photo_url?: string;
  original_model_id?: number;
}

export interface Product {
  id: number;
  user_id: number;
  title: string;
  content: string;
  category: string;
  start_price: number;
  condition?: 'new' | 'used_good' | 'used_fair' | null;
  stock_count: number;
  photo_url?: string;
  original_model_id?: number | null;
  seller_is_corporate?: boolean;
  is_active: boolean;
  start_date: string;
}

export interface ProductUpdateData {
  title?: string;
  content?: string;
  category?: string;
  start_price?: number;
  condition?: 'new' | 'used_good' | 'used_fair' | null;
  stock_count?: number;
  photo_url?: string;
  is_active?: boolean;
  original_model_id?: number | null;
}

export interface UserProfile {
  id: number;
  username: string;
  full_name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  bio?: string | null;
  store_address?: string | null;
  is_corporate: boolean;
  created_at: string;
}

export interface UserProfileUpdateData {
  username: string;
  full_name: string;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url?: string | null;
  store_address?: string | null;
}

export interface StoreRatingSummary {
  average: number;
  count: number;
  user_rating: number | null;
}

export interface ProfileFollowStatus {
  following: boolean;
  followers_count: number;
}

export interface FavoriteProductsUpdate {
  product_ids: number[];
  ignored_product_ids: number[];
}

export async function getFavoriteProductIds(userId: number): Promise<number[]> {
  const response = await fetch(`${API_URL}/profiles/${userId}/favorites`);
  if (!response.ok) {
    throw await createApiError(response, 'Favoriler yüklenemedi.');
  }
  const result: { product_ids: number[] } = await response.json();
  return result.product_ids;
}

export async function addFavoriteProducts(
  userId: number,
  productIds: number[],
): Promise<FavoriteProductsUpdate> {
  const response = await fetch(`${API_URL}/profiles/${userId}/favorites`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_ids: productIds }),
  });
  if (!response.ok) {
    throw await createApiError(response, 'Favoriler kaydedilemedi.');
  }
  return response.json();
}

export async function removeFavoriteProduct(userId: number, productId: number): Promise<void> {
  const response = await fetch(`${API_URL}/profiles/${userId}/favorites/${productId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw await createApiError(response, 'Favori kaldırılamadı.');
  }
}

export async function getFollowedProfiles(userId: number): Promise<UserProfile[]> {
  const response = await fetch(`${API_URL}/profiles/${userId}/following`);
  if (!response.ok) {
    throw await createApiError(response, 'Takip edilen profiller yüklenemedi.');
  }
  return response.json();
}

export interface PasswordUpdateData {
  current_password: string;
  new_password: string;
}

export interface Conversation {
  id: number;
  product_id?: number | null;
  product_title?: string | null;
  request_id?: number | null;
  request_title?: string | null;
  other_user_id: number;
  other_user_name: string;
  last_message?: string | null;
  updated_at: string;
  unread_count: number;
}

export interface ConversationCreateData {
  user_id: number;
  recipient_id: number;
  product_id?: number;
  request_id?: number;
}

export interface PurchaseRequest {
  id: number;
  user_id: number;
  title: string;
  content: string;
  category: string;
  quantity: number;
  max_budget?: number | null;
  condition_preference: 'any' | 'new' | 'used';
  delivery_location?: string | null;
  required_by?: string | null;
  invoice_required: boolean;
  requester_is_corporate: boolean;
  is_active: boolean;
  start_date: string;
}

export interface PurchaseRequestCreateData {
  user_id: number;
  title: string;
  content: string;
  category: string;
  quantity: number;
  max_budget?: number | null;
  condition_preference: 'any' | 'new' | 'used';
  delivery_location?: string | null;
  required_by?: string | null;
  invoice_required?: boolean;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  created_at: string;
}

export interface MessageCreateData {
  conversation_id: number;
  sender_id: number;
  content: string;
}

export interface AdminUser {
  id: number;
  username: string;
  full_name: string;
  email: string;
  is_corporate: boolean;
  is_active: boolean;
  created_at: string;
}

export interface AdminReport {
  id: number;
  reporter_id: number;
  target_type: 'product' | 'user';
  target_id: number;
  reason: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  created_at: string;
}

export interface Bid {
  id: number;
  product_id: number;
  user_id: number;
  amount: number;
  message?: string | null;
  created_at: string;
  status?: 'pending' | 'accepted' | 'not_selected';
}

export interface AcceptBidResponse {
  accepted_bid: Bid;
  product: Product;
}

export interface BidCreateData {
  product_id: number;
  user_id: number;
  amount: number;
  message?: string;
}

export interface CatalogModel {
  id: number;
  brand: string;
  name: string;
  variant?: string | null;
  mpn?: string | null;
  gtin?: string | null;
  aliases?: string | null;
  verified?: boolean;
  category: string;
  specifications?: string | null;
}

export interface PriceHistoryPoint {
  id: number;
  sale_price: number;
  condition?: string | null;
  sold_at: string;
}

export interface PriceHistoryResponse {
  model: CatalogModel | null;
  points: PriceHistoryPoint[];
}

export async function getCatalogModels(category?: string, query?: string): Promise<CatalogModel[]> {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (query?.trim()) params.set('q', query.trim());
  const search = params.size ? `?${params.toString()}` : '';
  const response = await fetch(`${API_URL}/api/catalog/models${search}`);
  if (!response.ok) {
    throw await createApiError(response, 'Orijinal ürün kataloğu yüklenemedi.');
  }
  return await response.json();
}

export async function createCatalogModel(
  model: Omit<CatalogModel, 'id'>,
): Promise<CatalogModel> {
  const response = await fetch(`${API_URL}/api/catalog/models`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(model),
  });
  if (!response.ok) {
    throw await createApiError(response, 'Model kataloğa eklenemedi.');
  }
  return await response.json();
}

export async function getProductPriceHistory(productId: number): Promise<PriceHistoryResponse> {
  const response = await fetch(`${API_URL}/api/products/${productId}/price-history`);
  if (!response.ok) {
    throw await createApiError(response, 'Fiyat geçmişi yüklenemedi.');
  }
  return await response.json();
}

export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Giriş başarısız.');
  }

  return await response.json();
}

export async function registerUser(userData: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Kayıt başarısız.');
  }

  return await response.json();
}

export async function requestPasswordReset(email: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/password-reset`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Şifre sıfırlama isteği gönderilemedi.');
  }
}

export interface UploadedImage {
  url: string;
  filename: string;
}

export async function uploadImage(
  file: File,
  kind: 'product' | 'avatar' | 'banner',
): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_URL}/api/uploads/${kind}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw await createApiError(response, 'Görsel yüklenemedi.');
  }

  return await response.json();
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/api/products`);
  if (!response.ok) {
    throw await createApiError(response, 'Ürünler yüklenemedi.');
  }
  return await response.json();
}

export async function getPurchaseRequests(userId?: number): Promise<PurchaseRequest[]> {
  const query = userId ? `?user_id=${userId}` : '';
  const response = await fetch(`${API_URL}/api/purchase-requests${query}`);
  if (!response.ok) {
    throw await createApiError(response, 'Alım talepleri yüklenemedi.');
  }
  return response.json();
}

export async function createPurchaseRequest(data: PurchaseRequestCreateData): Promise<PurchaseRequest> {
  const response = await fetch(`${API_URL}/api/purchase-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw await createApiError(response, 'Alım talebi oluşturulamadı.');
  }
  return response.json();
}

export async function updatePurchaseRequestStatus(
  requestId: number,
  userId: number,
  isActive: boolean,
): Promise<PurchaseRequest> {
  const response = await fetch(
    `${API_URL}/api/purchase-requests/${requestId}/status?is_active=${isActive}&user_id=${userId}`,
    { method: 'PATCH' },
  );
  if (!response.ok) {
    throw await createApiError(response, 'Alım talebi güncellenemedi.');
  }
  return response.json();
}

export async function createProduct(productData: ProductCreateData) {
  const response = await fetch(`${API_URL}/api/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Ürün oluşturulamadı.');
  }

  return await response.json();
}

export async function updateProduct(productId: number, productData: ProductUpdateData): Promise<Product> {
  const response = await fetch(`${API_URL}/api/products/${productId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'İlan güncellenemedi.');
  }

  return response.json();
}

export async function deleteProduct(productId: number): Promise<void> {
  const response = await fetch(`${API_URL}/api/products/${productId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw await createApiError(response, 'İlan silinemedi.');
  }
}

export async function getUserProfile(userId: number): Promise<UserProfile> {
  const response = await fetch(`${API_URL}/profiles/${userId}`);

  if (!response.ok) {
    throw await createApiError(response, 'Profil bilgileri alınamadı.');
  }

  return response.json();
}

export async function updateUserProfile(
  userId: number,
  profileData: UserProfileUpdateData,
): Promise<UserProfile> {
  const response = await fetch(`${API_URL}/profiles/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profileData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Profil bilgileri kaydedilemedi.');
  }

  return response.json();
}

export async function getProfileRating(
  profileId: number,
  raterId?: number,
): Promise<StoreRatingSummary> {
  const query = raterId ? `?rater_id=${raterId}` : '';
  const response = await fetch(`${API_URL}/profiles/${profileId}/ratings${query}`);
  if (!response.ok) {
    throw await createApiError(response, 'Profil puanları yüklenemedi.');
  }
  return response.json();
}

export async function submitProfileRating(
  profileId: number,
  raterId: number,
  rating: number,
): Promise<StoreRatingSummary> {
  const response = await fetch(`${API_URL}/profiles/${profileId}/ratings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rater_id: raterId, rating }),
  });
  if (!response.ok) {
    throw await createApiError(response, 'Profil puanlanamadı.');
  }
  return response.json();
}

export async function getProfileFollowStatus(
  profileId: number,
  followerId?: number,
): Promise<ProfileFollowStatus> {
  const query = followerId ? `?follower_id=${followerId}` : '';
  const response = await fetch(`${API_URL}/profiles/${profileId}/follow${query}`);
  if (!response.ok) {
    throw await createApiError(response, 'Takip bilgileri alınamadı.');
  }
  return response.json();
}

export async function followProfile(profileId: number, followerId: number): Promise<ProfileFollowStatus> {
  const response = await fetch(`${API_URL}/profiles/${profileId}/follow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ follower_id: followerId }),
  });
  if (!response.ok) {
    throw await createApiError(response, 'Profil takip edilemedi.');
  }
  return response.json();
}

export async function unfollowProfile(profileId: number, followerId: number): Promise<ProfileFollowStatus> {
  const response = await fetch(`${API_URL}/profiles/${profileId}/follow?follower_id=${followerId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw await createApiError(response, 'Profil takibi bırakılamadı.');
  }
  return response.json();
}

export async function updateUserPassword(userId: number, passwordData: PasswordUpdateData): Promise<void> {
  const response = await fetch(`${API_URL}/profiles/${userId}/password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(passwordData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Şifre güncellenemedi.');
  }
}

export async function getConversations(userId: number): Promise<Conversation[]> {
  const response = await fetch(`${API_URL}/api/conversations?user_id=${userId}`);
  if (!response.ok) {
    throw await createApiError(response, 'Mesaj kutusu yüklenemedi.');
  }
  return response.json();
}

export async function startConversation(data: ConversationCreateData): Promise<Conversation> {
  const response = await fetch(`${API_URL}/api/conversations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Konuşma başlatılamadı.');
  }

  return response.json();
}

export async function getMessages(conversationId: number): Promise<Message[]> {
  const response = await fetch(`${API_URL}/api/conversations/${conversationId}/messages`);
  if (!response.ok) {
    throw await createApiError(response, 'Mesajlar yüklenemedi.');
  }
  return response.json();
}

export async function sendMessage(data: MessageCreateData): Promise<Message> {
  const response = await fetch(`${API_URL}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Mesaj gönderilemedi.');
  }

  return response.json();
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await fetch(`${API_URL}/api/admin/users`);
  if (!response.ok) {
    throw await createApiError(response, 'Kullanıcı verileri yüklenemedi.');
  }
  return response.json();
}

export async function updateAdminUser(userId: number, isActive: boolean): Promise<AdminUser> {
  const response = await fetch(`${API_URL}/api/admin/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_active: isActive }),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Kullanıcı durumu güncellenemedi.');
  }
  return response.json();
}

export async function getAdminReports(): Promise<AdminReport[]> {
  const response = await fetch(`${API_URL}/api/admin/reports`);
  if (!response.ok) {
    throw await createApiError(response, 'Rapor verileri yüklenemedi.');
  }
  return response.json();
}

export async function updateAdminReport(
  reportId: number,
  status: AdminReport['status'],
): Promise<AdminReport> {
  const response = await fetch(`${API_URL}/api/admin/reports/${reportId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Rapor durumu güncellenemedi.');
  }
  return response.json();
}

export async function updateAdminProduct(productId: number, isActive: boolean): Promise<Product> {
  const response = await fetch(`${API_URL}/api/admin/products/${productId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_active: isActive }),
  });

  if (!response.ok) {
    throw await createApiError(response, 'İlan moderasyonu tamamlanamadı.');
  }
  return response.json();
}

export async function getBids(productId: number): Promise<Bid[]> {
  const response = await fetch(`${API_URL}/api/bids/${productId}`);
  if (!response.ok) {
    throw await createApiError(response, 'Teklifler yüklenemedi.');
  }
  return await response.json();
}

export async function createBid(bidData: BidCreateData) {
  const response = await fetch(`${API_URL}/api/bids`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(bidData),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Teklif verilemedi.');
  }

  return await response.json();
}

export async function acceptBid(bidId: number, sellerId: number): Promise<AcceptBidResponse> {
  const response = await fetch(`${API_URL}/api/bids/${bidId}/accept`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ seller_id: sellerId }),
  });

  if (!response.ok) {
    throw await createApiError(response, 'Teklif kabul edilemedi.');
  }

  return response.json();
}