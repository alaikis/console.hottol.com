## ADDED Requirements

### Requirement: OAuth2.0/OIDC Authorization
The system SHALL support OAuth2.0 and OIDC protocols for authentication and authorization.

#### Scenario: Authorization code flow
- **WHEN** client requests authorization code with client_id, redirect_uri, scope
- **THEN** system presents login page, after user login redirects with authorization code

#### Scenario: Token exchange
- **WHEN** client exchanges authorization code for access token
- **THEN** system returns access_token, refresh_token, expires_in, token_type

#### Scenario: Client credentials flow
- **WHEN** client requests token with client_id and client_secret
- **THEN** system authenticates client and returns access token for machine-to-machine

#### Scenario: PKCE flow
- **WHEN** public client requests authorization with code_challenge
- **THEN** system supports code_challenge and code_verifier for enhanced security

### Requirement: RBAC Role Management
The system SHALL support role-based access control with customizable permissions.

#### Scenario: Create custom role
- **WHEN** tenant admin creates a custom role with name and permission list
- **THEN** role is created and associated with tenant

#### Scenario: Assign role to member
- **WHEN** admin assigns role to member
- **THEN** member's permission set is updated and cached for authorization

#### Scenario: Permission check
- **WHEN** user attempts to perform action
- **THEN** system checks user's roles against required permissions before allowing

### Requirement: Developer Application
The system SHALL support developer applications with AppId and AppSecret.

#### Scenario: Create application
- **WHEN** developer creates new application with name and description
- **THEN** system generates AppId and AppSecret, sets initial status as active

#### Scenario: Rotate application secret
- **WHEN** developer requests secret rotation
- **THEN** system generates new AppSecret, old secret remains valid for 24 hours grace period

#### Scenario: Rate limiting
- **WHEN** application exceeds configured rate limit
- **THEN** requests are throttled with 429 status and Retry-After header

### Requirement: Operation Audit
The system SHALL log and provide search capability for sensitive operations.

#### Scenario: Log sensitive operation
- **WHEN** user performs sensitive operation (login, key management, permission change)
- **THEN** operation is logged with timestamp, user, IP, action, result

#### Scenario: Search audit logs
- **WHEN** admin searches audit logs with filters (date range, user, action type)
- **THEN** system returns paginated audit records matching criteria

### Requirement: SSO Session
The system SHALL support cross-product single sign-on with centralized session management.

#### Scenario: SSO login
- **WHEN** user logs in to any product in the platform
- **THEN** session is created and valid across all integrated products

#### Scenario: Session termination
- **WHEN** admin terminates user session
- **THEN** user is logged out from all products and next request requires re-authentication