// Strapi API Client
const STRAPI_URL = process.env.STRAPI_URL || "http://localhost:1337";
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

export interface StrapiResponse<T> {
  data: T | T[]; // Can be single item or array
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
  error?: {
    status: number;
    message: string;
  };
}

export interface StrapiUser {
  id: number;
  username: string;
  email: string;
  provider: string;
  confirmed: boolean;
  blocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StrapiAuthResponse {
  jwt: string;
  user: StrapiUser;
}

export interface StrapiRegisterResponse {
  jwt: string;
  user: StrapiUser;
}

// Strapi Product/Catalog Types
export interface StrapiProduct {
  id: number;
  attributes: {
    Title: string;
    Price: number;
    Description?: string;
    Available?: string; // Enumeration field - values: "Available" or "Out of Order"
    Currency?: string; // Currency field (e.g., "USD", "EUR", "$")
    Image?: {
      data: {
        id: number;
        attributes: {
          url: string;
          alternativeText?: string;
          width?: number;
          height?: number;
        };
      } | null;
    };
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

export interface StrapiCatalog {
  id: number;
  attributes: {
    name: string;
    description?: string;
    products?: {
      data: StrapiProduct[];
    };
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

// Strapi Order Types
export interface StrapiOrderItem {
  id: number;
  attributes: {
    productId: number;
    quantity: number;
    price: number;
    productName: string;
    createdAt: string;
    updatedAt: string;
  };
}

export interface StrapiOrder {
  id: number;
  attributes: {
    orderNumber?: string;
    userId?: number;
    // customerName is not in your Strapi schema - add it if needed
    customerEmail?: string;
    subtotal: number;
    tax: number;
    total: number;
    discountAmount?: number;
    appliedCoupon?: string;
    appliedPromotions?: any; // JSON field for applied promotions
    orderStatus: string; // Enumeration: pending, confirmed, preparing, ready, delivered, cancelled
    paymentStatus?: string; // Enumeration: pending, paid, failed, refunded
    paymentIntentId?: string; // Stripe payment intent ID
    paymentUrl?: string; // Stripe checkout session URL
    order_items?: {
      // Note: Field name matches Strapi schema (with underscore)
      data: StrapiOrderItem[];
    };
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

export interface StrapiFeedback {
  id: number;
  attributes: {
    customerName: string;
    customerEmail?: string;
    rating: number;
    feedbackText: string;
    category?: string;
    isApproved: boolean;
    isFeatured: boolean;
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

export interface StrapiLocation {
  id: number;
  attributes: {
    Name: string;
    Address: string;
    Phone?: string;
    Email?: string;
    Image?: {
      data: {
        id: number;
        attributes: {
          url: string;
          alternativeText?: string;
          width?: number;
          height?: number;
        };
      } | null;
    };
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

export interface StrapiPromotion {
  id: number;
  attributes: {
    Title: string;
    Description?: string;
    PromotionType: string;
    DiscountType: string;
    DiscountValue: number;
    StartDate: string;
    EndDate: string;
    IsActive: boolean;
    MinPurchaseAmount?: number;
    MaxDiscountAmount?: number;
    HappyHourStart?: string;
    HappyHourEnd?: string;
    Products?: {
      data: StrapiProduct[];
    };
    Image?: {
      data: {
        id: number;
        attributes: {
          url: string;
          alternativeText?: string;
        };
      } | null;
    };
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

export interface StrapiCoupon {
  id: number;
  attributes: {
    Code: string;
    Description?: string;
    DiscountType: string;
    DiscountValue: number;
    StartDate: string;
    EndDate: string;
    IsActive: boolean;
    UsageLimit?: number;
    UsageCount: number;
    MinPurchaseAmount?: number;
    MaxDiscountAmount?: number;
    IsSingleUse: boolean;
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
  };
}

class StrapiClient {
  private baseUrl: string;
  private apiToken: string | undefined;

  constructor() {
    this.baseUrl = STRAPI_URL;
    this.apiToken = STRAPI_API_TOKEN;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}/api${endpoint}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    // Add API token if available and no Authorization header is already set
    // (JWT tokens passed in options.headers should take precedence)
    if (this.apiToken && !headers["Authorization"]) {
      headers["Authorization"] = `Bearer ${this.apiToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        data: null,
        error: {
          status: response.status,
          name: "Error",
          message: response.statusText || "An error occurred",
          details: {},
        },
      }));
      // Return error response instead of throwing for better error handling
      return errorData as T;
    }

    return response.json();
  }

  // Authentication methods
  async register(
    email: string,
    password: string,
    username: string
  ): Promise<StrapiRegisterResponse> {
    return this.request<StrapiRegisterResponse>("/auth/local/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        username,
      }),
    });
  }

  async login(
    identifier: string,
    password: string
  ): Promise<StrapiAuthResponse> {
    return this.request<StrapiAuthResponse>("/auth/local", {
      method: "POST",
      body: JSON.stringify({
        identifier, // Can be email or username
        password,
      }),
    });
  }

  async refreshToken(refreshToken: string): Promise<StrapiAuthResponse> {
    return this.request<StrapiAuthResponse>("/auth/refresh-token", {
      method: "POST",
      body: JSON.stringify({
        refreshToken,
      }),
    });
  }

  async getMe(jwt: string): Promise<StrapiUser> {
    return this.request<StrapiUser>("/users/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
  }

  // Content methods
  async getProducts(params?: {
    populate?: string;
    filters?: Record<string, any>;
    sort?: string;
    pagination?: { page?: number; pageSize?: number };
  }): Promise<StrapiResponse<StrapiProduct[]>> {
    const queryParams = new URLSearchParams();

    // Strapi v4 populate format
    if (params?.populate) {
      queryParams.append("populate", params.populate);
    } else {
      // Populate all fields including relations
      queryParams.append("populate", "*");
    }

    if (params?.filters) {
      // Strapi v4 filters format - handle nested filters properly
      const buildFilterParams = (
        filters: Record<string, any>,
        prefix: string = "filters"
      ) => {
        Object.entries(filters).forEach(([key, value]) => {
          if (value && typeof value === "object" && !Array.isArray(value)) {
            // Handle nested objects (e.g., { $containsi: "query" })
            Object.entries(value).forEach(([nestedKey, nestedValue]) => {
              if (nestedKey.startsWith("$")) {
                // Operator like $containsi, $eq, etc.
                queryParams.append(
                  `${prefix}[${key}][${nestedKey}]`,
                  String(nestedValue)
                );
              } else {
                // Recursively handle deeper nesting
                buildFilterParams(
                  { [nestedKey]: nestedValue },
                  `${prefix}[${key}]`
                );
              }
            });
          } else {
            // Simple value
            queryParams.append(`${prefix}[${key}]`, String(value));
          }
        });
      };
      buildFilterParams(params.filters);
    }

    if (params?.sort) {
      queryParams.append("sort", params.sort);
    }

    if (params?.pagination) {
      if (params.pagination.page) {
        queryParams.append(
          "pagination[page]",
          params.pagination.page.toString()
        );
      }
      if (params.pagination.pageSize) {
        queryParams.append(
          "pagination[pageSize]",
          params.pagination.pageSize.toString()
        );
      }
    }

    const query = queryParams.toString();
    const endpoint = `/products${query ? `?${query}` : ""}`;
    console.log("🔗 Fetching from:", `${this.baseUrl}/api${endpoint}`);

    return this.request<StrapiResponse<StrapiProduct[]>>(endpoint, {
      method: "GET",
    });
  }

  async getProduct(
    id: number,
    populate?: string
  ): Promise<StrapiResponse<StrapiProduct>> {
    const query = populate ? `?populate=${populate}` : "?populate=*";
    return this.request<StrapiResponse<StrapiProduct>>(
      `/products/${id}${query}`,
      {
        method: "GET",
      }
    );
  }

  async getCatalogs(params?: {
    populate?: string;
    filters?: Record<string, any>;
  }): Promise<StrapiResponse<StrapiCatalog[]>> {
    const queryParams = new URLSearchParams();

    if (params?.populate) {
      queryParams.append("populate", params.populate);
    } else {
      queryParams.append("populate", "*"); // Populate products by default
    }

    if (params?.filters) {
      queryParams.append("filters", JSON.stringify(params.filters));
    }

    const query = queryParams.toString();
    return this.request<StrapiResponse<StrapiCatalog[]>>(`/catalogs?${query}`, {
      method: "GET",
    });
  }

  async getCatalog(
    id: number,
    populate?: string
  ): Promise<StrapiResponse<StrapiCatalog>> {
    const query = populate ? `?populate=${populate}` : "?populate=*";
    return this.request<StrapiResponse<StrapiCatalog>>(
      `/catalogs/${id}${query}`,
      {
        method: "GET",
      }
    );
  }

  // Order methods
  async createOrder(orderData: {
    userId?: number;
    customerName?: string;
    customerEmail?: string;
    subtotal: number;
    tax: number;
    total: number;
    discountAmount?: number;
    appliedCoupon?: string;
    appliedPromotions?: Array<{ id: number; name: string }>;
    orderStatus?: string;
    orderItems: Array<{
      productId: number;
      quantity: number;
      price: number;
      productName: string;
    }>;
  }): Promise<StrapiResponse<StrapiOrder>> {
    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)
      .toUpperCase()}`;

    // First, create order items (if order-items content type exists)
    let itemIds: number[] = [];

    try {
      const orderItemPromises = orderData.orderItems.map(async (item) => {
        const itemPayload = {
          data: {
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            productName: item.productName,
          },
        };

        const response = await this.request<StrapiResponse<StrapiOrderItem>>(
          "/order-items",
          {
            method: "POST",
            body: JSON.stringify(itemPayload),
          }
        );

        return response.data;
      });

      const createdItems = await Promise.all(orderItemPromises);
      itemIds = createdItems
        .map((item: any) => {
          const itemData = Array.isArray(item) ? item[0] : item;
          return itemData?.id;
        })
        .filter((id): id is number => id !== undefined);
    } catch (error) {
      console.warn(
        "Could not create order items separately, will include in order:",
        error
      );
      // If order-items content type doesn't exist, we'll store items as JSON or skip relation
    }

    // Then create the order
    // Note: Field names must match exactly what you created in Strapi Content-Type Builder
    const payload: any = {
      data: {
        orderNumber,
        subtotal: orderData.subtotal,
        tax: orderData.tax,
        total: orderData.total,
        orderStatus: orderData.orderStatus || "pending",
        paymentStatus: "pending",
      },
    };

    // Only add fields if they have values (to avoid validation errors)
    if (orderData.userId) {
      payload.data.userId = orderData.userId;
    }
    // Note: customerName is not in your Strapi schema, so we skip it
    // If you need it, add it to the Order content type in Strapi
    if (orderData.customerEmail) {
      payload.data.customerEmail = orderData.customerEmail;
    }
    // Add discount fields if they exist
    if (orderData.discountAmount !== undefined && orderData.discountAmount > 0) {
      payload.data.discountAmount = orderData.discountAmount;
    }
    if (orderData.appliedCoupon) {
      payload.data.appliedCoupon = orderData.appliedCoupon;
    }
    if (orderData.appliedPromotions && orderData.appliedPromotions.length > 0) {
      payload.data.appliedPromotions = orderData.appliedPromotions;
    }
    // Only add order_items relation if items were created successfully
    // Note: Field name must match Strapi exactly - it's "order_items" not "orderItems"
    if (itemIds.length > 0) {
      payload.data.order_items = itemIds;
    }

    console.log(
      "Creating order with payload:",
      JSON.stringify(payload, null, 2)
    );

    return this.request<StrapiResponse<StrapiOrder>>("/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getOrders(params?: {
    populate?: string;
    filters?: Record<string, any>;
    sort?: string;
  }): Promise<StrapiResponse<StrapiOrder[]>> {
    const queryParams = new URLSearchParams();

    if (params?.populate) {
      queryParams.append("populate", params.populate);
    } else {
      queryParams.append("populate", "*"); // Populate relations by default
    }

    if (params?.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (typeof value === "object") {
          Object.entries(value).forEach(([op, val]) => {
            queryParams.append(`filters[${key}][${op}]`, String(val));
          });
        } else {
          queryParams.append(`filters[${key}]`, String(value));
        }
      });
    }

    if (params?.sort) {
      queryParams.append("sort", params.sort);
    } else {
      queryParams.append("sort", "createdAt:desc"); // Newest first by default
    }

    const query = queryParams.toString();
    return this.request<StrapiResponse<StrapiOrder[]>>(`/orders?${query}`, {
      method: "GET",
    });
  }

  async createFeedback(feedbackData: {
    customerName: string;
    customerEmail?: string;
    rating: number;
    feedbackText: string;
    category?: string;
    isApproved?: boolean;
    isFeatured?: boolean;
  }): Promise<StrapiResponse<StrapiFeedback>> {
    const payload: {
      data: {
        customerName: string;
        customerEmail?: string;
        rating: number;
        feedbackText: string;
        category?: string;
        isApproved: boolean;
        isFeatured: boolean;
      };
    } = {
      data: {
        customerName: feedbackData.customerName,
        rating: feedbackData.rating,
        feedbackText: feedbackData.feedbackText,
        isApproved: feedbackData.isApproved || false,
        isFeatured: feedbackData.isFeatured || false,
      },
    };

    if (feedbackData.customerEmail) {
      payload.data.customerEmail = feedbackData.customerEmail;
    }

    if (feedbackData.category) {
      payload.data.category = feedbackData.category;
    }

    return this.request<StrapiResponse<StrapiFeedback>>("/feedbacks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getFeedbacks(params?: {
    populate?: string;
    filters?: Record<string, any>;
    sort?: string;
  }): Promise<StrapiResponse<StrapiFeedback[]>> {
    const queryParams = new URLSearchParams();

    if (params?.populate) {
      queryParams.append("populate", params.populate);
    } else {
      queryParams.append("populate", "*");
    }

    if (params?.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (typeof value === "object") {
          Object.entries(value).forEach(([op, val]) => {
            queryParams.append(`filters[${key}][${op}]`, String(val));
          });
        } else {
          queryParams.append(`filters[${key}]`, String(value));
        }
      });
    }

    if (params?.sort) {
      queryParams.append("sort", params.sort);
    } else {
      queryParams.append("sort", "createdAt:desc");
    }

    const query = queryParams.toString();
    return this.request<StrapiResponse<StrapiFeedback[]>>(
      `/feedbacks?${query}`,
      {
        method: "GET",
      }
    );
  }

  async getOrder(
    id: number,
    populate?: string
  ): Promise<StrapiResponse<StrapiOrder>> {
    const query = populate ? `?populate=${populate}` : "?populate=*";
    return this.request<StrapiResponse<StrapiOrder>>(`/orders/${id}${query}`, {
      method: "GET",
    });
  }

  async updateOrder(
    id: number,
    data: Partial<StrapiOrder["attributes"]>
  ): Promise<StrapiResponse<StrapiOrder>> {
    return this.request<StrapiResponse<StrapiOrder>>(`/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ data }),
    });
  }

  // Location methods
  async getLocations(params?: {
    populate?: string;
    filters?: Record<string, any>;
    sort?: string;
  }): Promise<StrapiResponse<StrapiLocation[]>> {
    const queryParams = new URLSearchParams();

    if (params?.populate) {
      queryParams.append("populate", params.populate);
    } else {
      queryParams.append("populate", "*");
    }

    if (params?.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (typeof value === "object") {
          Object.entries(value).forEach(([op, val]) => {
            queryParams.append(`filters[${key}][${op}]`, String(val));
          });
        } else {
          queryParams.append(`filters[${key}]`, String(value));
        }
      });
    }

    if (params?.sort) {
      queryParams.append("sort", params.sort);
    } else {
      queryParams.append("sort", "createdAt:asc");
    }

    const query = queryParams.toString();
    return this.request<StrapiResponse<StrapiLocation[]>>(
      `/locations?${query}`,
      {
        method: "GET",
      }
    );
  }

	async getPromotions(params?: {
		populate?: string;
		filters?: Record<string, any>;
		sort?: string;
	}): Promise<StrapiResponse<StrapiPromotion[]>> {
		const queryParams = new URLSearchParams();
		
		if (params?.populate) {
			queryParams.append('populate', params.populate);
		} else {
			queryParams.append('populate', '*');
		}
	
		if (params?.filters) {
			Object.entries(params.filters).forEach(([key, value]) => {
				if (typeof value === 'object') {
					Object.entries(value).forEach(([op, val]) => {
						queryParams.append(`filters[${key}][${op}]`, String(val));
					});
				} else {
					queryParams.append(`filters[${key}]`, String(value));
				}
			});
		}
	
		if (params?.sort) {
			queryParams.append('sort', params.sort);
		}
	
		const query = queryParams.toString();
		return this.request<StrapiResponse<StrapiPromotion[]>>(`/promotions?${query}`, {
			method: 'GET',
		});
	}
	
	async getCoupons(params?: {
		populate?: string;
		filters?: Record<string, any>;
	}): Promise<StrapiResponse<StrapiCoupon[]>> {
		const queryParams = new URLSearchParams();
		
		if (params?.populate) {
			queryParams.append('populate', params.populate);
		} else {
			queryParams.append('populate', '*');
		}
	
		if (params?.filters) {
			Object.entries(params.filters).forEach(([key, value]) => {
				if (typeof value === 'object') {
					Object.entries(value).forEach(([op, val]) => {
						queryParams.append(`filters[${key}][${op}]`, String(val));
					});
				} else {
					queryParams.append(`filters[${key}]`, String(value));
				}
			});
		}
	
		const query = queryParams.toString();
		return this.request<StrapiResponse<StrapiCoupon[]>>(`/coupons?${query}`, {
			method: 'GET',
		});
	}
	
	async validateCoupon(code: string): Promise<StrapiResponse<StrapiCoupon>> {
		const now = new Date().toISOString();
		return this.getCoupons({
			filters: {
				Code: { $eq: code },
				IsActive: { $eq: true },
				StartDate: { $lte: now },
				EndDate: { $gte: now },
			},
		}).then((response) => {
			if (response.error || !response.data || (Array.isArray(response.data) && response.data.length === 0)) {
				return {
					data: [] as StrapiCoupon[],
					error: {
						status: 404,
						message: 'Coupon not found or expired',
					},
				} as StrapiResponse<StrapiCoupon>;
			}
			const coupon = Array.isArray(response.data) ? response.data[0] : response.data;
			return { data: coupon, error: undefined } as StrapiResponse<StrapiCoupon>;
		});
	}
}

// Export singleton instance
export const strapiClient = new StrapiClient();
