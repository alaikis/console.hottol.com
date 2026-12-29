## ADDED Requirements

### Requirement: Tenant CRUD
The system SHALL support creating, reading, updating, and deleting tenants through admin console.

#### Scenario: Create tenant
- **WHEN** admin creates a new tenant with name and domain
- **THEN** tenant record is created with default status and timestamp

#### Scenario: Query tenant
- **WHEN** admin queries tenant by ID
- **THEN** tenant details are returned including name, domain, status, created_at

### Requirement: Tenant Isolation
The system SHALL ensure complete data isolation between tenants.

#### Scenario: Cross-tenant access blocked
- **WHEN** user from tenant A attempts to access data of tenant B
- **THEN** access is denied with 403 forbidden

#### Scenario: Tenant ID injection
- **WHEN** any data query is executed
- **THEN** tenant_id filter is automatically injected to prevent data leakage

### Requirement: Organization Tree
The system SHALL support hierarchical organization structure per tenant.

#### Scenario: Create department
- **WHEN** tenant admin creates a department under organization
- **THEN** department is created with parent reference and tenant_id

#### Scenario: Move member between departments
- **WHEN** admin moves member from department A to department B
- **THEN** member's department_id is updated and audit log is generated

### Requirement: Member Management
The system SHALL support member lifecycle management within tenant.

#### Scenario: Add member
- **WHEN** tenant admin adds a new member with email and role
- **THEN** member is created with tenant_id association and initial status

#### Scenario: Disable member
- **WHEN** tenant admin disables a member account
- **THEN** member status is set to disabled and all sessions are invalidated

#### Scenario: Batch import members
- **WHEN** admin uploads CSV with member data
- **THEN** system parses CSV and creates members in bulk with validation

### Requirement: Tenant Quota Management
The system SHALL enforce resource quotas per tenant.

#### Scenario: Check quota before operation
- **WHEN** tenant attempts to consume resource (SMS/email/storage)
- **THEN** system checks current usage against quota limit before allowing operation

#### Scenario: Quota exceeded
- **WHEN** tenant consumption exceeds quota limit
- **THEN** operation is rejected with quota exceeded error message