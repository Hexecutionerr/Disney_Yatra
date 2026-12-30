import api from "./api";

export const packageService = {
  getAll: async (params = {}) => {
    const { data } = await api.get("/packages", { params });
    return data;
  },
  getBySlugOrId: async (slugOrId) => {
    const { data } = await api.get(`/packages/${slugOrId}`);
    return data;
  },
  getReviews: async (packageId) => {
    const { data } = await api.get(`/reviews/package/${packageId}`);
    return data;
  },
};

export const bookingService = {
  create: async (payload) => {
    const { data } = await api.post("/bookings", payload);
    return data;
  },
  getMyBookings: async () => {
    const { data } = await api.get("/bookings/my");
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/bookings/${id}`);
    return data;
  },
  cancel: async (id) => {
    const { data } = await api.patch(`/bookings/${id}/cancel`);
    return data;
  },
};

export const reviewService = {
  create: async (payload) => {
    const { data } = await api.post("/reviews", payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/reviews/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
};

export const inquiryService = {
  submit: async (payload) => {
    const { data } = await api.post("/inquiries", payload);
    return data;
  },
};

export const aiService = {
  recommend: async (message) => {
    const { data } = await api.post("/ai/recommend", { message });
    return data;
  },
};

export const wishlistService = {
  getAll: async () => {
    const { data } = await api.get("/auth/wishlist");
    return data;
  },
  toggle: async (packageId) => {
    const { data } = await api.post(`/auth/wishlist/${packageId}`);
    return data;
  },
};

export const adminService = {
  getStats: async () => {
    const { data } = await api.get("/admin/stats");
    return data;
  },
  getPackages: async (params = {}) => {
    const { data } = await api.get("/admin/packages", { params });
    return data;
  },
  createPackage: async (payload) => {
    const { data } = await api.post("/packages", payload);
    return data;
  },
  updatePackage: async (id, payload) => {
    const { data } = await api.put(`/packages/${id}`, payload);
    return data;
  },
  deletePackage: async (id) => {
    const { data } = await api.delete(`/packages/${id}`);
    return data;
  },
  getBookings: async (params = {}) => {
    const { data } = await api.get("/admin/bookings", { params });
    return data;
  },
  updateBookingStatus: async (id, payload) => {
    const { data } = await api.patch(`/admin/bookings/${id}/status`, payload);
    return data;
  },
  getUsers: async (params = {}) => {
    const { data } = await api.get("/admin/users", { params });
    return data;
  },
  getInquiries: async (params = {}) => {
    const { data } = await api.get("/admin/inquiries", { params });
    return data;
  },
  updateInquiryStatus: async (id, status) => {
    const { data } = await api.patch(`/admin/inquiries/${id}/status`, { status });
    return data;
  },
  getReviews: async (params = {}) => {
    const { data } = await api.get("/admin/reviews", { params });
    return data;
  },
  updateReviewStatus: async (id, status) => {
    const { data } = await api.patch(`/admin/reviews/${id}/status`, { status });
    return data;
  },
  deleteReview: async (id) => {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
};
