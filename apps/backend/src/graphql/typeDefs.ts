export const typeDefs = `#graphql
  type User {
    id: ID!
    firstName: String!
    lastName: String!
    email: String!
    phone: String
    role: String!
    membershipType: String
    avatarUrl: String
    isActive: Boolean!
    createdAt: String!
  }

  type SalesPoint {
    month: Int!
    value: Float!
  }

  type GymService {
    id: ID!
    title: String!
    slug: String!
    description: String!
    category: String!
    price: Float!
    imageUrl: String
    stock: Int!
    features: [String!]!
    sales: [SalesPoint!]!
    isActive: Boolean!
  }

  type Trainer {
    id: ID!
    name: String!
    specialty: String!
    experienceYears: Int!
    hourlyRate: Float!
    rating: Float!
    availability: [String!]!
    imageUrl: String
    audioUrl: String
    isActive: Boolean!
  }

  type Booking {
    id: ID!
    userId: ID!
    trainerId: ID!
    trainerName: String!
    trainerSpecialty: String
    sessionType: String!
    startTime: String!
    endTime: String!
    status: String!
    notes: String
    createdAt: String!
  }

  type Review {
    id: ID!
    serviceId: ID!
    userId: ID!
    authorName: String!
    rating: Int!
    comment: String!
    createdAt: String!
  }

  type AdminSummary {
    totalUsers: Int!
    activeServices: Int!
    activeTrainers: Int!
    totalBookings: Int!
    pendingBookings: Int!
    totalOrders: Int!
    totalRevenue: Float!
  }

  type Query {
    me: User
    services(search: String, category: String): [GymService!]!
    service(id: ID!): GymService
    trainers: [Trainer!]!
    myBookings: [Booking!]!
    serviceReviews(serviceId: ID!): [Review!]!
    adminDashboardStats: AdminSummary!
  }

  type Mutation {
    createBooking(
      trainerId: ID!
      sessionType: String!
      startTime: String!
      endTime: String!
      notes: String
    ): Booking!
    cancelBooking(id: ID!): Booking!
    createReview(serviceId: ID!, rating: Int!, comment: String!): Review!
  }
`;
