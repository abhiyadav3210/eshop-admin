"use client";
import { useState } from "react";
import { gql } from "@apollo/client";
// useQuery comes from the react-specific module
import { useQuery, useMutation } from "@apollo/client/react";
import { DataTable, Text, Box, Button, Layer, Heading, Form, FormField, TextInput } from "grommet";
// 1. Define Queries and Mutations
const GET_USERS = gql`
  query GetUsers {
    users {
      id
      email
      role
      firstName
      lastName
      department
      designation
      salary
    }
  }
`;
const UPDATE_USER = gql`
  mutation UpdateUser(
    $id: ID!
    $email: String!
    $role: String
    $firstName: String!
    $lastName: String!
    $department: String!
    $designation: String!
    $salary: Float!
  ) {
    updateUser(
      id: $id
      email: $email
      role: $role
      firstName: $firstName
      lastName: $lastName
      department: $department
      designation: $designation
      salary: $salary
    ) {
      id
    }
  }
`;
const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      id
    }
  }
`;
export default function EmployeeTable({ userRole }) {
  const { loading, data } = useQuery(GET_USERS);
  const [editingUser, setEditingUser] = useState(null); // Tracks the user being edited
  // Delete User Mutation
  const [deleteUser] = useMutation(DELETE_USER, {
    refetchQueries: [{ query: GET_USERS }],
  });
  // Update User Mutation
  const [updateUser, { loading: updating }] = useMutation(UPDATE_USER, {
    refetchQueries: [{ query: GET_USERS }],
    onCompleted: () => setEditingUser(null), // Close modal on success
  });
  if (loading) return <Box p="medium">Loading...</Box>;
  const isAdmin = userRole === "ADMIN";
  // Define table columns
  const columns = [
    { property: "firstName", header: <Text>First Name</Text> },
    { property: "lastName", header: <Text>Last Name</Text> },
    { property: "department", header: <Text>Department</Text> },
    { property: "salary", header: <Text>Salary</Text>, render: (d) => `$${d.salary}` },
  ];
  // If the logged-in user is an ADMIN, append the Actions column
  if (isAdmin) {
    columns.push({
      property: "actions",
      header: <Text>Actions</Text>,
      render: (datum) => (
        <Box direction="row" gap="small">
          <Button
            label="Edit"
            size="small"
            onClick={() => setEditingUser({ ...datum })}
          />
          <Button
            label="Delete"
            size="small"
            color="status-critical"
            onClick={() => {
              if (confirm(`Delete ${datum.firstName}?`)) {
                deleteUser({ variables: { id: datum.id } });
              }
            }}
          />
        </Box>
      ),
    });
  }
  const handleEditSubmit = ({ value }) => {
    if (!editingUser) return; // <-- Add this line to prevent reading properties of null

    updateUser({
      variables: {
        id: editingUser.id,
        email: editingUser.email,
        role: editingUser.role,
        firstName: value.firstName,
        lastName: value.lastName,
        department: value.department,
        designation: value.designation,
        salary: parseFloat(value.salary) || 0,
      },
    });
  };

  return (
    <Box pad="medium">
      <DataTable columns={columns} data={data?.users || []} step={10} />
      {/* Edit User Modal (Layer) */}
      {editingUser && (
        <Layer
          onEsc={() => setEditingUser(null)}
          onClickOutside={() => setEditingUser(null)}
        >
          <Box pad="medium" width="medium">
            <Heading level={3} margin={{ bottom: "medium" }}>Edit User</Heading>
            <Form
              value={editingUser}
              onChange={(next) => setEditingUser(next)}
              onSubmit={handleEditSubmit}
            >
              <FormField label="First Name" name="firstName" required>
                <TextInput name="firstName" />
              </FormField>
              <FormField label="Last Name" name="lastName" required>
                <TextInput name="lastName" />
              </FormField>
              <FormField label="Department" name="department" required>
                <TextInput name="department" />
              </FormField>
              <FormField label="Designation" name="designation" required>
                <TextInput name="designation" />
              </FormField>
              <FormField label="Salary" name="salary" required>
                <TextInput name="salary" type="number" />
              </FormField>
              <Box direction="row" gap="medium" margin={{ top: "medium" }} justify="end">
                <Button label="Cancel" onClick={() => setEditingUser(null)} />
                <Button type="submit" label={updating ? "Saving..." : "Save"} primary disabled={updating} />
              </Box>
            </Form>
          </Box>
        </Layer>
      )}
    </Box>
  );
}

