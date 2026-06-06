export const typeDefs = `
  type User {
    id: ID!
    email: String!
    role: String!
    firstName: String!
    lastName: String!
    createdAt: String!
  }

  type Address {
    id: ID!
    street: String!
    city: String!
    state: String!
    postalCode: String!
    country: String!
  }

  type Category {
    id: ID!
    name: String!
    description: String
    products: [Product]
  }

  type Product {
    id: ID!
    name: String!
    description: String!
    price: Float!
    imageUrl: String!
    stock: Int!
    categoryId: String!
    category: Category!
  }

  type Order {
    id: ID!
    userId: String!
    user: User!
    total: Float!
    status: String!
    createdAt: String!
    orderItems: [OrderItem]!
  }

  type OrderItem {
    id: ID!
    orderId: String!
    productId: String!
    product: Product!
    quantity: Int!
    price: Float!
  }

  input OrderItemInput {
    productId: String!
    quantity: Int!
    price: Float!
  }

  type SalesAnalytics {
    totalSales: Float!
    totalOrders: Int!
    totalProducts: Int!
    totalUsers: Int!
  }

  type Query {
    products(categoryId: String, search: String): [Product]
    product(id: ID!): Product
    categories: [Category]
    orders: [Order]
    adminSalesAnalytics: SalesAnalytics
  }

  type Mutation {
    createCategory(name: String!, description: String): Category
    
    createProduct(
      name: String!
      description: String!
      price: Float!
      imageUrl: String!
      stock: Int!
      categoryId: String!
    ): Product

    updateProduct(
      id: ID!
      name: String
      description: String
      price: Float
      imageUrl: String
      stock: Int
      categoryId: String
    ): Product

    deleteProduct(id: ID!): Product

    createOrder(
      orderItems: [OrderItemInput!]!
      total: Float!
    ): Order

    updateOrderStatus(
      id: ID!
      status: String!
    ): Order
  }
`;