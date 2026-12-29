# AWS IAM & Organizations – Database Architecture

## 1. Overview

This project demonstrates a relational database architecture inspired by **AWS Identity and Access Management (IAM)** and **AWS Organizations**.

The architecture models:

- Organization hierarchy (Root, OUs, Accounts, Users)
- Groups and role management
- Resource management
- Identity-based and resource-based policies
- Permissions boundaries
- Session policies
- Service Control Policies (SCPs)
- Policy and entity attachments
- Active and expired user sessions

The database uses a centralized `attachments` table to associate different entities without creating separate mapping tables for every relationship.

---

## 2. Sample Organization

Let's use one organization with:

- 1 Root
- 2 Organizational Units (OUs)
- 2 AWS Accounts
- 3 Users

### A. Hierarchy Nodes

The `hierarchy_nodes` table represents the organizational structure.

| node_id | parent_id | node_type | name |
|---|---|---|---|
| N001 | NULL | ROOT | Root |
| N002 | N001 | OU | Engineering |
| N003 | N002 | OU | Development |
| N004 | N003 | ACCOUNT | Dev Account |
| N005 | N004 | USER | Ayush |
| N006 | N004 | USER | Rahul |
| N007 | N002 | OU | Finance |
| N008 | N007 | ACCOUNT | Finance Account |
| N009 | N008 | USER | Priya |

**Hierarchy representation:**

```text
Root (N001)
│
└── Engineering (N002)
    │
    ├── Development (N003)
    │   │
    │   └── Dev Account (N004)
    │       ├── Ayush (N005)
    │       └── Rahul (N006)
    │
    └── Finance (N007)
        │
        └── Finance Account (N008)
            └── Priya (N009)
```

---

## 3. Groups

The `groups` table represents collections of users within an account.

| group_id | name | account_id |
|---|---|---|
| G001 | Developers | N004 |
| G002 | Administrators | N004 |
| G003 | FinanceTeam | N008 |

## 4. Roles

The `roles` table defines roles that users or groups can be associated with.

| role_id | name | account_id |
|---|---|---|
| R001 | DeveloperRole | N004 |
| R002 | AdminRole | N004 |
| R003 | FinanceRole | N008 |

Roles determine which permissions can be assumed by an identity.

---

## 5. Resources

The `resources` table stores resources independently of the organization hierarchy.

**Important:** Resources do not contain an `account_id` column. Their identity and ownership can be determined through their ARN and associated resource policies.

| resource_id | resource_type | resource_name | arn |
|---|---|---|---|
| RES001 | S3 | dev-storage | arn:aws:s3:::dev-storage |
| RES002 | EC2 | dev-server | arn:aws:ec2:ap-south-1:111111111111:instance/i-001 |
| RES003 | RDS | finance-db | arn:aws:rds:ap-south-1:222222222222:db:finance-db |

---

## 6. Policies

The `policies` table stores different policy types.

| policy_id | name | policy_type | resource_id |
|---|---|---|---|
| P001 | S3ReadPolicy | IDENTITY | RES001 |
| P002 | EC2ManagePolicy | IDENTITY | RES002 |
| P003 | FinanceDBPolicy | RESOURCE | RES003 |
| P004 | DeveloperBoundary | PERMISSIONS_BOUNDARY | NULL |
| P005 | SessionRestriction | SESSION | NULL |
| P006 | DenyOutsideRegion | IDENTITY | NULL |

### Policy Types

| Policy Type | Purpose |
|---|---|
| IDENTITY | Grants or denies permissions to an identity |
| RESOURCE | Defines permissions directly on a resource |
| PERMISSIONS_BOUNDARY | Sets the maximum permissions an identity can receive |
| SESSION | Restricts permissions for an individual session |

---

## 7. Service Control Policies (SCPs)

The `service_control_policies` table represents organization-level restrictions.

An SCP defines the maximum available permissions for accounts within an organization. It does not grant permissions by itself.

| scp_id | name | policy_id |
|---|---|---|
| SCP001 | RegionRestriction | P006 |

---

## 8. Attachments

The `attachments` table establishes relationships between different entities.

Instead of maintaining separate mapping tables for users, groups, roles, policies and SCPs, a common attachment structure is used.

| attachment_id | source_type | source_id | target_type | target_id |
|---|---|---|---|---|
| A001 | USER | N005 | GROUP | G001 |
| A002 | USER | N006 | GROUP | G001 |
| A003 | GROUP | G001 | ROLE | R001 |
| A004 | USER | N005 | ROLE | R002 |
| A005 | ROLE | R001 | POLICY | P001 |
| A006 | ROLE | R001 | POLICY | P002 |
| A007 | RESOURCE | RES003 | POLICY | P003 |
| A008 | ROLE | R001 | POLICY | P004 |
| A009 | SCP | SCP001 | NODE | N001 |
| A010 | USER | N005 | POLICY | P005 |

### Relationship Explanation

1. Ayush and Rahul belong to the Developers group.
2. Developers group is associated with DeveloperRole.
3. Ayush is additionally associated with AdminRole.
4. DeveloperRole has S3ReadPolicy and EC2ManagePolicy.
5. FinanceDBPolicy is attached to the finance database resource.
6. DeveloperBoundary is associated with DeveloperRole.
7. RegionRestriction SCP is attached to the organization root.
8. SessionRestriction is associated with Ayush's session-related permissions.

---

## 9. Sessions

The `sessions` table tracks temporary authentication sessions.

| session_id | user_id | account_id | role_id | session_policy_id | status |
|---|---|---|---|---|---|
| S001 | N005 | N004 | R001 | P005 | ACTIVE |
| S002 | N006 | N004 | R001 | NULL | ACTIVE |
| S003 | N009 | N008 | R003 | NULL | EXPIRED |

### Session Explanation

- **S001:** Ayush has an active session using DeveloperRole with an additional session policy.
- **S002:** Rahul has an active session using DeveloperRole without an additional session policy.
- **S003:** Priya's FinanceRole session has expired.

---

## 10. Authorization Flow

When a user attempts to access a resource, the application evaluates the relevant identity, policies, boundaries, session restrictions and organization-level controls.

### Example: Ayush accesses the dev-storage S3 bucket

```text
Ayush (N005)
    │
    ▼
Active Session (S001)
    │
    ▼
DeveloperRole (R001)
    │
    ├── S3ReadPolicy (P001)
    │
    ├── EC2ManagePolicy (P002)
    │
    ├── DeveloperBoundary (P004)
    │
    └── SessionRestriction (P005)
    │
    ▼
Organization SCP (SCP001)
    │
    ▼
Requested Resource
    │
    ▼
Authorization Decision
    │
    ├── ALLOW
    └── DENY
```

### Authorization Considerations

1. Verify that the user has an active authenticated session.
2. Identify the role associated with the session.
3. Collect applicable identity-based policies.
4. Evaluate resource-based policies where applicable.
5. Apply permissions boundaries.
6. Apply session policies.
7. Apply applicable SCP restrictions.
8. Evaluate explicit denies and permission grants.
9. Return the final authorization decision.

**Important:** An explicit deny overrides an allow. An SCP or permissions boundary cannot independently grant permissions.

---

## 11. Database Tables Summary

| Table | Responsibility |
|---|---|
| hierarchy_nodes | Organization, OU, account and user hierarchy |
| groups | User groups |
| roles | Role definitions |
| resources | Cloud resource registry |
| policies | Policy definitions |
| service_control_policies | Organization-level SCP definitions |
| attachments | Relationships between entities |
| sessions | Temporary user authentication sessions |

---

## 12. Architectural Objective

The objective is to build a flexible authorization system inspired by AWS IAM and AWS Organizations using a relational database.

The architecture separates:

- **Identity:** Users, groups and roles.
- **Organization:** Root, OUs and accounts.
- **Resources:** Cloud resources and their identifiers.
- **Policies:** Permission definitions and restrictions.
- **Attachments:** Relationships between entities.
- **Sessions:** Temporary authenticated access.

This design provides a foundation for implementing centralized authorization, hierarchical access control and policy evaluation in a Node.js backend using PostgreSQL and Drizzle ORM.

Our frontend UI part in HTML form is already inside this repository and all tables for schema are also available, now the main task for developer is to automate the process in such a way that a non-developer could easily be able to build projects through AI, so first part is to give prompt to generate drizzle schema for tables, non-developer has created through readme and have put inside the github repo, second task is to take readme and generate prod grade UI with features like adding, deleting, updating and listing stuff. So, one is schema prompt and other is UI generation prompt and two jobs are being automated. Let's see how can we automate the job of backend developer using AI. So, here we have used claude AI for frontend artifact, let's see claude is more feasible or google AI studio.




