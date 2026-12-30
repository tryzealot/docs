// ===== Gateway 相关类型 =====
export interface GatewayClient {
  orders: (encryptedEmail: string, token: string) => Promise<OrdersResponse>;
  generateLicense: (data: LicenseRequest) => Promise<LicenseResponse>;
  requestDeliveryLink: (email: string) => Promise<DeliveryLinkResponse>;
  submitInquiry: (data: InquirySubmitRequest) => Promise<InquirySubmitResponse>;
  pricing: () => Promise<GatewayPricingResponse>;
  requestProDocsLink: (
    data: ProDocsRequestLinkRequest,
  ) => Promise<ProDocsRequestLinkResponse>;
  exchangeProDocsToken: (token: string) => Promise<ProDocsExchangeResponse>;
  listProDocs: (
    sessionToken: string,
    locale: ProDocsLocale,
  ) => Promise<ProDocsListResponse>;
  getProDoc: (
    sessionToken: string,
    slug: string,
    locale: ProDocsLocale,
  ) => Promise<ProDocDetail>;
}

/**
 * Public promotional discount attached to a gateway plan.
 */
export interface GatewayPlanDiscount {
  id?: string;
  code: string | null;
  type: 'percentage' | 'flat' | 'flat_per_seat';
  amount: number;
  currencyCode: string | null;
  recur: boolean;
  maximumRecurringIntervals: number | null;
  expiresAt: string | null;
}

/**
 * One plan in the gateway's public catalog. `amount` is in the lowest currency
 * denomination (cents for USD), so it must be scaled before display.
 */
export interface GatewayPlan {
  code: string;
  paddlePriceId: string;
  amount: number;
  currency: string;
  billingCycle: 'monthly' | 'yearly' | 'lifetime';
  discount?: GatewayPlanDiscount | null;
}

/**
 * Storefront availability published by the gateway. `prelaunch` means the
 * product is not on sale yet and no plans are listed.
 */
export type StorefrontStatus = 'available' | 'prelaunch';

export interface GatewayPricingResponse {
  /** Missing on older gateways; consumers treat that as `available`. */
  status?: StorefrontStatus;
  plans: GatewayPlan[];
}

export interface DeliveryLinkResponse {
  status: string;
}

export interface InquirySubmitRequest {
  name: string;
  email: string;
  content: string;
  turnstileToken: string;
}

export interface InquirySubmitResponse {
  status: string;
}

export type ProDocsLocale = 'en' | 'zh-Hans' | 'ja';

export interface ProDocsRequestLinkRequest {
  email: string;
  turnstileToken: string;
  locale: ProDocsLocale;
}

export interface ProDocsRequestLinkResponse {
  ok: boolean;
}

export interface ProDocsExchangeResponse {
  token: string;
  expiresAt: string;
  email: string;
}

export interface ProDocSummary {
  slug: string;
  title: string;
  summary: string;
  order: number;
  locale: ProDocsLocale;
  fallback: boolean;
}

export interface ProDocsListResponse {
  locale: ProDocsLocale;
  docs: ProDocSummary[];
}

export interface ProDocDetail extends ProDocSummary {
  content: string;
}

// ===== 订单相关类型 =====
export interface Customer {
  id: string;
  email: string;
}

export interface License {
  id: string;
  key: string;
  active: boolean;
}

export interface Order {
  id: string;
  totalAmount: number;
  currency: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
  paidAt?: string;
}

export interface Subscription {
  id: string;
  status: 'active' | 'cancelled' | 'paused' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface OrdersResponse {
  customer?: Customer;
  license?: License;
  orders: Order[];
  subscription?: Subscription;
}

// ===== License 相关类型 =====
export interface LicenseRequest {
  transactionId: string;
  checkoutId: string;
  customerEmail: string;
  priceId: string;
}

export interface LicenseData {
  id: number;
  key: string;
  expiredAt: string;
  active: boolean;
}

export interface OrderData {
  id: string;
  totalAmount: number;
  currency: string;
  status: string;
}

export interface SubscriptionData {
  id: string;
  status: string;
  currentPeriodEnd: string;
}

export interface LicenseCustomer {
  id: string;
  email: string;
  paddleCustomerId: string;
}

export interface LicenseResponse {
  success: boolean;
  message?: string;
  license?: LicenseData;
  order?: OrderData;
  subscription?: SubscriptionData;
  customer?: LicenseCustomer;
}

// ===== Paddle 相关类型 =====
export interface PaddleCheckoutSettings {
  variant: 'multi-page' | 'inline';
  locale: string;
  theme: 'dark' | 'light';
  allowLogout: boolean;
  showAddTaxId: boolean;
  successUrl: string;
  displayMode?: 'inline' | 'overlay';
  frameTarget?: string;
  frameStyle?: string;
  frameInitialHeight?: string;
}

export interface PaddleCheckoutOptions {
  checkout: {
    settings: PaddleCheckoutSettings;
  };
  eventCallback: (data: PaddleEvent) => void;
}

export interface PaddleEventData {
  id: string;
  transaction_id?: string;
  customer?: {
    email: string;
    name?: string;
  };
  items?: Array<{
    price_id: string;
  }>;
  totals?: {
    total: number;
  };
}

export interface PaddleEvent {
  name: 'checkout.completed' | 'checkout.payment.failed' | 'checkout.error' | 'checkout.payment.error' | 'checkout.closed' | 'checkout.customer.updated' | string;
  /** Error events have no `data`; their fields are top-level on the event. */
  data?: PaddleEventData;
  code?: string;
  detail?: string;
  type?: string;
  documentation_url?: string;
}

export interface PaddleCheckoutItem {
  priceId: string;
  quantity?: number;
}

export interface PaddleCheckoutOpenOptions {
  customer?: {
    email: string;
    name?: string;
    address?: {
      countryCode: string;
    };
  };
  discountCode?: string | null;
  discountId?: string | null;
  items: PaddleCheckoutItem[];
  customData?: {
    customerEmail?: string;
    priceId: string;
    userId?: string;
  };
  settings?: Partial<PaddleCheckoutSettings>;
}

export interface PaddleInstance {
  Initialized: boolean;
  Checkout: {
    open: (options: PaddleCheckoutOpenOptions) => void;
  };
  Spinner: {
    show: () => void;
    hide?: () => void;
  };
  PricePreview: (request: {
    items: PaddleCheckoutItem[];
    address?: { countryCode: string; postalCode?: string };
  }) => Promise<PaddlePricePreviewResponse>;
}

export interface PaddlePricePreviewItem {
  price: { id: string };
  formattedTotals: {
    total: string;
    subtotal?: string;
    discount?: string;
  };
}

export interface PaddlePricePreviewResponse {
  data: {
    /** Transaction currency after Paddle localization, e.g. "JPY" or "CNY". */
    currencyCode?: string;
    details: {
      lineItems: PaddlePricePreviewItem[];
    };
  };
}

// ===== 交易数据类型 =====
export interface TransactionData {
  transactionId: string;
  checkoutId: string;
  customerEmail: string;
  priceId: string;
  amount?: number;
}

export interface ErrorData {
  errorCode: string;
  errorMessage: string;
  priceId?: string;
}

// ===== Pricing 相关类型 =====
export interface PricingButtonConfig {
  text: string;
  id?: string;
  href?: string;
  type: 'link' | 'paddle';
}

export interface PricingTierItem {
  key: 'community' | 'pro';
  name: string;
  subtitle: string;
  badge?: string;
  /** Display text for a tier that has no gateway price, such as "Free". */
  price?: string;
  frequency?: string;
  features: string[];
  more?: { text: string; href: string };
  button: PricingButtonConfig;
  highlight: boolean;
}

export interface PricingComparisonRow {
  key: string;
  feature: string;
  community: boolean | string;
  pro: boolean | string;
}

export interface PricingFaqItem {
  key: string;
  question: string;
  answer: string;
}

// ===== Region 相关类型 =====
export interface Region {
  locale: string;
  value: string;
  label: string;
}