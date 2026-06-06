"use client";
import { useState } from "react";
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import { Box, Tabs, Tab, DataTable, Text, Button, Layer, Heading, Form, FormField, TextInput, TextArea, Select, Card, Grid } from "grommet";
import { Edit, Trash, Add } from "grommet-icons";

const GET_ADMIN_DATA = gql`
  query GetAdminData {
    products {
      id
      name
      description
      price
      imageUrl
      stock
      categoryId
      category {
        name
      }
    }
    categories {
      id
      name
    }
    orders {
      id
      total
      status
      createdAt
      user {
        email
        firstName
        lastName
      }
      orderItems {
        product {
          name
        }
        quantity
        price
      }
    }
    adminSalesAnalytics {
      totalSales
      totalOrders
      totalProducts
      totalUsers
    }
  }
`;

const CREATE_PRODUCT = gql`
  mutation CreateProduct($name: String!, $description: String!, $price: Float!, $imageUrl: String!, $stock: Int!, $categoryId: String!) {
    createProduct(name: $name, description: $description, price: $price, imageUrl: $imageUrl, stock: $stock, categoryId: $categoryId) {
      id
    }
  }
`;

const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($id: ID!, $name: String, $description: String, $price: Float, $imageUrl: String, $stock: Int, $categoryId: String) {
    updateProduct(id: $id, name: $name, description: $description, price: $price, imageUrl: $imageUrl, stock: $stock, categoryId: $categoryId) {
      id
    }
  }
`;

const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: ID!) {
    deleteProduct(id: $id) {
      id
    }
  }
`;

const CREATE_CATEGORY = gql`
  mutation CreateCategory($name: String!, $description: String) {
    createCategory(name: $name, description: $description) {
      id
    }
  }
`;

const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($id: ID!, $status: String!) {
    updateOrderStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export default function AdminPanel() {
  const { loading, data, refetch } = useQuery(GET_ADMIN_DATA);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: "", description: "", price: "", imageUrl: "", stock: "", categoryId: ""
  });
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });

  // Mutations
  const [createProduct] = useMutation(CREATE_PRODUCT, { onCompleted: () => { setShowAddProduct(false); refetch(); } });
  const [updateProduct] = useMutation(UPDATE_PRODUCT, { onCompleted: () => { setEditingProduct(null); refetch(); } });
  const [deleteProduct] = useMutation(DELETE_PRODUCT, { onCompleted: () => refetch() });
  const [createCategory] = useMutation(CREATE_CATEGORY, { onCompleted: () => { setShowAddCategory(false); refetch(); } });
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS, { onCompleted: () => refetch() });

  if (loading) return <Box pad="xlarge" align="center"><Text>Loading Admin Panel...</Text></Box>;

  const products = data?.products || [];
  const categories = data?.categories || [];
  const orders = data?.orders || [];
  const analytics = data?.adminSalesAnalytics || { totalSales: 0, totalOrders: 0, totalProducts: 0, totalUsers: 0 };

  const handleAddProductSubmit = ({ value }) => {
    // Extract ID string if categoryId is an object
    const categoryId = typeof value.categoryId === "object" ? value.categoryId.id : value.categoryId;

    createProduct({
      variables: {
        ...value,
        categoryId,
        price: parseFloat(value.price),
        stock: parseInt(value.stock)
      }
    });
  };

  const handleEditProductSubmit = ({ value }) => {
    if (!editingProduct) return;
    // Extract ID string if categoryId is an object
    const categoryId = typeof value.categoryId === "object" ? value.categoryId.id : value.categoryId;

    updateProduct({
      variables: {
        id: editingProduct.id,
        name: value.name,
        description: value.description,
        price: parseFloat(value.price),
        imageUrl: value.imageUrl,
        stock: parseInt(value.stock),
        categoryId
      }
    });
  };

  const handleAddCategorySubmit = ({ value }) => {
    createCategory({ variables: value });
  };

  return (
    <Box fill pad="small">
      <Tabs>
        {/* Tab 1: Analytics */}
        <Tab title="Analytics">
          <Box pad="medium">
            <Heading level={3}>Sales Summary</Heading>
            <Grid columns="small" gap="medium" margin={{ top: "medium" }}>
              <Card background="brand" pad="medium" align="center">
                <Text size="large" weight="bold">${analytics.totalSales.toFixed(2)}</Text>
                <Text size="small">Total Revenue</Text>
              </Card>
              <Card background="light-3" pad="medium" align="center">
                <Text size="large" weight="bold">{analytics.totalOrders}</Text>
                <Text size="small">Orders Received</Text>
              </Card>
              <Card background="light-3" pad="medium" align="center">
                <Text size="large" weight="bold">{analytics.totalProducts}</Text>
                <Text size="small">Products Active</Text>
              </Card>
              <Card background="light-3" pad="medium" align="center">
                <Text size="large" weight="bold">{analytics.totalUsers}</Text>
                <Text size="small">Registered Users</Text>
              </Card>
            </Grid>
          </Box>
        </Tab>

        {/* Tab 2: Products */}
        <Tab title="Products">
          <Box pad="medium">
            <Box direction="row" justify="between" align="center" margin={{ bottom: "medium" }}>
              <Heading level={3} margin="none">Product Inventory</Heading>
              <Button icon={<Add />} label="New Product" onClick={() => setShowAddProduct(true)} primary />
            </Box>

            <DataTable
              columns={[
                { property: "name", header: "Product Name" },
                { property: "category.name", header: "Category" },
                { property: "price", header: "Price", render: (d) => `$${d.price.toFixed(2)}` },
                { property: "stock", header: "Stock Levels" },
                {
                  property: "actions",
                  header: "Actions",
                  render: (d) => (
                    <Box direction="row" gap="small">
                      <Button icon={<Edit />} onClick={() => setEditingProduct({ ...d })} />
                      <Button icon={<Trash />} onClick={() => { if (confirm(`Delete ${d.name}?`)) deleteProduct({ variables: { id: d.id } }) }} color="status-critical" />
                    </Box>
                  )
                }
              ]}
              data={products}
            />
          </Box>
        </Tab>

        {/* Tab 3: Categories */}
        <Tab title="Categories">
          <Box pad="medium">
            <Box direction="row" justify="between" align="center" margin={{ bottom: "medium" }}>
              <Heading level={3} margin="none">Categories</Heading>
              <Button icon={<Add />} label="New Category" onClick={() => setShowAddCategory(true)} primary />
            </Box>

            <DataTable
              columns={[
                { property: "name", header: "Category Name" }
              ]}
              data={categories}
            />
          </Box>
        </Tab>

        {/* Tab 4: Orders */}
        <Tab title="Orders">
          <Box pad="medium">
            <Heading level={3}>Customer Orders</Heading>
            <DataTable
              columns={[
                { property: "id", header: "Order ID", render: (d) => <Text size="small">{d.id.substring(0, 8)}...</Text> },
                { property: "user.email", header: "Customer" },
                { property: "total", header: "Total Value", render: (d) => `$${d.total.toFixed(2)}` },
                { property: "status", header: "Status" },
                {
                  property: "actions",
                  header: "Update Status",
                  render: (d) => (
                    <Select
                      options={["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"]}
                      value={d.status}
                      onChange={({ option }) => updateOrderStatus({ variables: { id: d.id, status: option } })}
                    />
                  )
                }
              ]}
              data={orders}
            />
          </Box>
        </Tab>
      </Tabs>

      {/* Add Product Modal */}
      {showAddProduct && (
        <Layer onClickOutside={() => setShowAddProduct(false)} onEsc={() => setShowAddProduct(false)}>
          <Box pad="medium" width="large">
            <Heading level={3}>Add New Product</Heading>
            <Form
              value={newProduct}
              onChange={next => setNewProduct(next)}
              onSubmit={handleAddProductSubmit}
            >
              <FormField label="Product Name" name="name" required>
                <TextInput name="name" />
              </FormField>
              <FormField label="Description" name="description" required>
                <TextArea name="description" />
              </FormField>
              <FormField label="Price ($)" name="price" required>
                <TextInput type="number" name="price" />
              </FormField>
              <FormField label="Stock" name="stock" required>
                <TextInput type="number" name="stock" />
              </FormField>
              <FormField label="Image URL" name="imageUrl" required>
                <TextInput name="imageUrl" />
              </FormField>
              <FormField label="Category" name="categoryId" required>
                <Select
                  options={categories}
                  labelKey="name"
                  valueKey="id"
                  name="categoryId"
                />
              </FormField>
              <Box direction="row" gap="medium" justify="end" margin={{ top: "medium" }}>
                <Button label="Cancel" onClick={() => setShowAddProduct(false)} />
                <Button type="submit" label="Save Product" primary />
              </Box>
            </Form>
          </Box>
        </Layer>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <Layer onClickOutside={() => setEditingProduct(null)} onEsc={() => setEditingProduct(null)}>
          <Box pad="medium" width="large">
            <Heading level={3}>Edit Product</Heading>
            <Form
              value={editingProduct}
              onChange={next => setEditingProduct(next)}
              onSubmit={handleEditProductSubmit}
            >
              <FormField label="Product Name" name="name" required>
                <TextInput name="name" />
              </FormField>
              <FormField label="Description" name="description" required>
                <TextArea name="description" />
              </FormField>
              <FormField label="Price ($)" name="price" required>
                <TextInput type="number" name="price" />
              </FormField>
              <FormField label="Stock" name="stock" required>
                <TextInput type="number" name="stock" />
              </FormField>
              <FormField label="Image URL" name="imageUrl" required>
                <TextInput name="imageUrl" />
              </FormField>
              <FormField label="Category" name="categoryId" required>
                <Select
                  options={categories}
                  labelKey="name"
                  valueKey="id"
                  name="categoryId"
                />
              </FormField>
              <Box direction="row" gap="medium" justify="end" margin={{ top: "medium" }}>
                <Button label="Cancel" onClick={() => setEditingProduct(null)} />
                <Button type="submit" label="Save Changes" primary />
              </Box>
            </Form>
          </Box>
        </Layer>
      )}

      {/* Add Category Modal */}
      {showAddCategory && (
        <Layer onClickOutside={() => setShowAddCategory(false)} onEsc={() => setShowAddCategory(false)}>
          <Box pad="medium" width="medium">
            <Heading level={3}>Add New Category</Heading>
            <Form
              value={newCategory}
              onChange={next => setNewCategory(next)}
              onSubmit={handleAddCategorySubmit}
            >
              <FormField label="Category Name" name="name" required>
                <TextInput name="name" />
              </FormField>
              <FormField label="Description" name="description">
                <TextInput name="description" />
              </FormField>
              <Box direction="row" gap="medium" justify="end" margin={{ top: "medium" }}>
                <Button label="Cancel" onClick={() => setShowAddCategory(false)} />
                <Button type="submit" label="Save Category" primary />
              </Box>
            </Form>
          </Box>
        </Layer>
      )}
    </Box>
  );
}
