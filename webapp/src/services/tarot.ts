import api from './api'

// Tarot card
export interface TarotCard {
  id: number
  cardName: string
  cardMeaningUpright: string
  cardMeaningReversed: string
  cardDescription: string
  suit: string // Major Arcana / Minor Arcana
}

// A single drawn card
export interface DrawnCard {
  cardId: number
  cardName: string
  position: 'Upright' | 'Reversed'
  meaning: string
}

// Draw result
export interface DrawResult {
  drawId: number
  cards: DrawnCard[]
  canUsePaidFeatures: boolean
  remainingFreeDraws: number
  isWeighted?: boolean // Emotion-weighted draw specific
  aiInterpretation?: string // Full AI analysis of the spread
}

// Emotion-weighted draw request
export interface WeightedDrawParams {
  count: number
  emotionState: string
}

// Diary
export interface Diary {
  id: number
  userId: number
  drawId: number
  content: string
  mood: string
  createdAt: string
  aiInterpretation?: string // AI analysis for this diary entry
}

export interface DiaryListResponse {
  total: number
  size: number
  page: number
  list: Diary[]
}

// Community post
export interface Post {
  id: number
  content: string
  likeCount: number
  createdAt: string
}

export interface PostListResponse {
  total: number
  size: number
  page: number
  list: Post[]
}

// Recharge package
export interface RechargePackage {
  id: number
  packageName: string
  packageType: number // 1-One-time unlock, 2-Monthly membership
  description: string
  price: number
  validityPeriod: number // -1 permanent, 30 days
  extraDraws: number | null
}

// Order
export interface Order {
  orderId: number
  status: number // 0-unpaid
  packageInfo: {
    id: number
    packageName: string
    price: number
  }
  paymentAmount: number
}

// Payment result
export interface PayResult {
  userInfo: {
    userType: number
    membershipExpireAt: string | null
    remainingDraws: number // -1 unlimited
  }
  orderId: number
  status: number
}

export const tarotService = {
  // Get tarot card deck
  async getCards(): Promise<TarotCard[]> {
    return api.get<TarotCard[]>('/tarot/cards')
  },

  // Normal draw
  async drawCards(count: number = 3): Promise<DrawResult> {
    return api.post<DrawResult>('/tarot/draw', { count })
  },

  // VIP emotion-weighted draw
  async weightedDraw(params: WeightedDrawParams): Promise<DrawResult> {
    return api.post<DrawResult>('/tarot/weighted-draw', params)
  },

  // Get AI interpretation for a specific draw
  async getInterpretation(drawId: number): Promise<{ interpretation: string }> {
    return api.get<{ interpretation: string }>(`/tarot/draw/${drawId}/interpretation`)
  },
}

export const diaryService = {
  // Create diary
  async create(params: { drawId: number; content: string; mood: string }): Promise<Diary> {
    return api.post<Diary>('/diary', params)
  },

  // Update diary
  async update(id: number, params: { content: string; mood: string }): Promise<Diary> {
    return api.put<Diary>(`/diary/${id}`, params)
  },

  // Get diary list (paginated)
  async getList(page: number = 1, size: number = 10): Promise<DiaryListResponse> {
    return api.get<DiaryListResponse>('/diary', { page: String(page), size: String(size) })
  },

  // Get diary detail
  async getById(id: number): Promise<Diary> {
    return api.get<Diary>(`/diary/${id}`)
  },

  // Delete diary
  async delete(id: number): Promise<void> {
    return api.delete(`/diary/${id}`)
  },
}

export const communityService = {
  // Create anonymous post
  async createPost(content: string): Promise<Post> {
    return api.post<Post>('/community/posts', { content })
  },

  // Get post list (paginated)
  async getPosts(page: number = 1, size: number = 10): Promise<PostListResponse> {
    return api.get<PostListResponse>('/community/posts', { page: String(page), size: String(size) })
  },

  // Like post
  async likePost(id: number): Promise<{ likeCount: number }> {
    return api.post<{ likeCount: number }>(`/community/posts/${id}/like`)
  },
}

export const rechargeService = {
  // Get recharge package list
  async getPackages(): Promise<RechargePackage[]> {
    return api.get<RechargePackage[]>('/recharge/packages')
  },

  // Create recharge order
  async createOrder(packageId: number): Promise<Order> {
    return api.post<Order>('/recharge/orders', { packageId })
  },

  // Simulate payment
  async pay(orderId: number): Promise<PayResult> {
    return api.post<PayResult>(`/recharge/orders/${orderId}/pay`)
  },
}
