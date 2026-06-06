import { prisma } from "@/lib/prisma";

export const resolvers = {
  Query: {
    products: async (_, args) => {
      const { categoryId, search } = args;
      const where = {};
      if (categoryId) {
        where.categoryId = categoryId;
      }
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }
      return await prisma.product.findMany({
        where,
        include: { category: true },
      });
    },
    product: async (_, { id }) => {
      return await prisma.product.findUnique({
        where: { id },
        include: { category: true },
      });
    },
    categories: async () => {
      return await prisma.category.findMany({
        include: { products: true },
      });
    },
    orders: async (_, __, context) => {
      const session = context.session;
      if (!session || !session.user) {
        throw new Error("Unauthorized");
      }

      if (session.user.role === "ADMIN") {
        return await prisma.order.findMany({
          include: { user: true, orderItems: { include: { product: true } } },
          orderBy: { createdAt: "desc" },
        });
      }

      return await prisma.order.findMany({
        where: { userId: session.user.id },
        include: { user: true, orderItems: { include: { product: true } } },
        orderBy: { createdAt: "desc" },
      });
    },
    adminSalesAnalytics: async (_, __, context) => {
      const session = context.session;
      if (!session || !session.user || session.user.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }

      const totalSalesAgg = await prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      });
      const totalOrders = await prisma.order.count();
      const totalProducts = await prisma.product.count();
      const totalUsers = await prisma.user.count();

      return {
        totalSales: totalSalesAgg._sum.total || 0,
        totalOrders,
        totalProducts,
        totalUsers,
      };
    },
  },
  Mutation: {
    createCategory: async (_, args, context) => {
      if (context.session?.user?.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      return await prisma.category.create({
        data: {
          name: args.name,
          description: args.description,
        },
      });
    },
    createProduct: async (_, args, context) => {
      if (context.session?.user?.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      return await prisma.product.create({
        data: {
          name: args.name,
          description: args.description,
          price: args.price,
          imageUrl: args.imageUrl,
          stock: args.stock,
          categoryId: args.categoryId,
        },
        include: { category: true },
      });
    },
    updateProduct: async (_, args, context) => {
      if (context.session?.user?.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      const { id, ...data } = args;
      return await prisma.product.update({
        where: { id },
        data: data,
        include: { category: true },
      });
    },
    deleteProduct: async (_, { id }, context) => {
      if (context.session?.user?.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      return await prisma.product.delete({
        where: { id },
      });
    },
    createOrder: async (_, args, context) => {
      const session = context.session;
      if (!session || !session.user) {
        throw new Error("Unauthorized");
      }

      // Safe stock management transaction
      return await prisma.$transaction(async (tx) => {
        const order = await tx.order.create({
          data: {
            userId: session.user.id,
            total: args.total,
            status: "PENDING",
            orderItems: {
              create: args.orderItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
              })),
            },
          },
          include: {
            orderItems: { include: { product: true } },
            user: true,
          },
        });

        // Decrement stock levels for each purchased item
        for (const item of args.orderItems) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
            },
          });
        }

        return order;
      });
    },
    updateOrderStatus: async (_, { id, status }, context) => {
      if (context.session?.user?.role !== "ADMIN") {
        throw new Error("Unauthorized");
      }
      return await prisma.order.update({
        where: { id },
        data: { status },
        include: {
          user: true,
          orderItems: { include: { product: true } },
        },
      });
    },
  },
};
