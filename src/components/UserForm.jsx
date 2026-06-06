"use client";
import { useState } from "react";
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";

import { Box, Form, FormField, TextInput, Button, Heading } from "grommet";

// 1. Define the Mutation
const CREATE_USER = gql`
  mutation CreateUser(
    $email: String!
    $role: String
    $firstName: String!
    $lastName: String!
    $department: String!
    $designation: String!
    $salary: Float!
  ) {
    createUser(
      email: $email
      role: $role
      firstName: $firstName
      lastName: $lastName
      department: $department
      designation: $designation
      salary: $salary
    ) {
      id
      email
    }
  }
`;

// To refresh the list after adding a user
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

export default function UserForm() {
    const [formData, setFormData] = useState({
        email: "",
        role: "EMPLOYEE",
        firstName: "",
        lastName: "",
        department: "",
        designation: "",
        salary: "",
    });

    // 2. Setup useMutation hook
    const [createUser, { loading, error }] = useMutation(CREATE_USER, {
        refetchQueries: [{ query: GET_USERS }], // automatically updates the table!
        onCompleted: () => {
            // Clear form on success
            setFormData({
                email: "",
                role: "EMPLOYEE",
                firstName: "",
                lastName: "",
                department: "",
                designation: "",
                salary: "",
            });
        },
    });

    const handleSubmit = ({value}) => {
        createUser({
            variables: {
                ...value,
                salary: parseFloat(value.salary) || 0, // Convert string salary input to a float number
            },
        });
    };

    return (
        <Box pad="medium" background="light-1" round="small" elevation="small" width="medium">
            <Heading level={3} margin={{ bottom: "medium" }}>Add New User</Heading>

            <Form onSubmit={handleSubmit} 
            value={formData}

            onChange={(nextValue)=>{
                setFormData(nextValue)
            }}
            >
                <FormField label="Email" name="email" required>
                    <TextInput name="email"
                    />
                </FormField>

                <FormField label="First Name" name="firstName" required>
                    <TextInput name="firstName"
                    />
                </FormField>

                <FormField label="Last Name" name="lastName" required>
                    <TextInput name="lastName"
                    />
                </FormField>

                <FormField label="Department" name="department" required>
                    <TextInput name="department"
                    />
                </FormField>

                <FormField label="Designation" name="designation" required>
                    <TextInput name="designation"/>
                </FormField>

                <FormField label="Salary" name="salary" required>
                    <TextInput name="salary"
                    />
                </FormField>

                {error && <Box pad="small" background="status-critical" margin={{ vertical: "small" }}>{error.message}</Box>}

                <Button
                    type="submit"
                    primary
                    label={loading ? "Saving..." : "Add User"}
                    disabled={loading}
                    margin={{ top: "medium" }}
                />
            </Form>
        </Box>
    );
}
