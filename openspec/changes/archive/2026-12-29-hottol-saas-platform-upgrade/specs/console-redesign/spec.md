## ADDED Requirements

### Requirement: Backward Compatibility (向后兼容与持续可用)
The system SHALL preserve all pre-existing functionality and compatibility while introducing the SaaS/multi-tenant platform. No existing feature may break, degrade, or become inaccessible as a result of the upgrade; existing data, APIs, endpoints, login states, menus, and third-party clients MUST remain operational and available throughout the migration and after it completes.

#### Scenario: Existing endpoints remain functional
- **WHEN** a pre-existing endpoint (e.g. /message/sms/send, /devops/storage/object, /graph/auth/sign, /calc/scheduler/*) is called after the upgrade
- **THEN** it behaves identically to before (same route, params, response envelope, error codes), returns code 200 for success, and no registration/route is silently removed

#### Scenario: Existing login state remains valid
- **WHEN** an existing user's token (JWT minted before the upgrade, without tenant_id/session_id claims) calls an authenticated endpoint during migration
- **THEN** it is accepted without re-issuance (ApiFilter fallback to Merchant.Id), and the user's authenticated session works as before

#### Scenario: Old menu consumers still navigate
- **WHEN** an old frontend or client relies on legacy menu routes or the prior sidebar structure
- **THEN** menu-data consumers of /system/user/menu/list continue to receive a compatible structure (array of menu items), and any intentionally-hidden private module menu is hidden by configuration (not by breaking the response shape)

#### Scenario: Unit/integration regression gates
- **WHEN** the acceptance test suite (backend go test, frontend npm test) runs
- **THEN** it includes regression coverage proving pre-existing features still function (login flow, send endpoints, tenancy guards, menu filters) and any test marked "legacy compat" passes

#### Scenario: Rollback restores original behavior
- **WHEN** the upgrade is rolled back (per docs/rollback-plan.md)
- **THEN** the pre-upgrade behavior is fully restored (menus, endpoints, login, data) per the plan's verification checklist

### Requirement: Dashboard Home
The system SHALL provide a dashboard home page with usage overview and quick actions.

#### Scenario: Display usage overview
- **WHEN** user navigates to home page
- **THEN** system displays quota usage summary, today's consumption, and quick entry links

#### Scenario: Display announcements
- **WHEN** user views home page
- **THEN** system shows latest announcements and notifications from platform

#### Scenario: Quick action shortcuts
- **WHEN** user views home page
- **THEN** system displays quick action buttons for common tasks (send message, upload file, etc.)

### Requirement: Service Zone (服务区)
The system SHALL organize capabilities into service zones for navigation.

#### Scenario: Display service zones
- **WHEN** user views service menu
- **THEN** capabilities are grouped into zones: Authorization/Messaging/File/Reports/Translate/Scheduler/Workflow/Backup/INP

#### Scenario: Disabled service visibility
- **WHEN** tenant has not subscribed to a service
- **THEN** service is visible but disabled with subscription prompt

### Requirement: Management Zone (管理区)
The system SHALL provide management section for tenant administration.

#### Scenario: Display management menu
- **WHEN** user with admin role views menu
- **THEN** management section shows: Organization & Members, Package & Usage, Finance Center, Open Platform, System Settings

#### Scenario: Menu by role
- **WHEN** user menu is rendered
- **THEN** menu items are filtered by user's roles and assigned permissions

### Requirement: Menu Driven by Role and Package
The system SHALL dynamically generate menu based on user role and subscribed package.

#### Scenario: Menu based on role
- **WHEN** user logs in
- **THEN** menu is generated from role-permission mapping

#### Scenario: Menu based on package
- **WHEN** tenant views service menu
- **THEN** unavailable services (not in package) are shown as disabled

#### Scenario: Unauthorized route access
- **WHEN** user navigates to route without permission
- **THEN** system redirects to "No Permission" page

### Requirement: Tenant Switching
The system SHALL support tenant switching for users with multiple tenant memberships.

#### Scenario: Switch tenant
- **WHEN** user with multiple tenant memberships switches tenant
- **THEN** session is updated with new tenant context, menu is refreshed

#### Scenario: Display current tenant
- **WHEN** user views header
- **THEN** current tenant name and logo are displayed in header area

### Requirement: Menu Version Management
The system SHALL support multiple menu versions with tenant-level configuration.

#### Scenario: Configure supported menu versions
- **WHEN** platform admin configures supported menu versions in SystemConfig
- **THEN** system stores supported versions in tb_system_config (code: supported_menu_versions, config: JSON array like ["v1","v2"])

#### Scenario: Set default menu version
- **WHEN** platform admin sets default menu version in SystemConfig
- **THEN** system stores default version (code: default_menu_version, config: version string)

#### Scenario: Tenant selects menu version
- **WHEN** tenant admin selects preferred menu version
- **THEN** system stores tenant's choice in tenant configuration (tenant_menu_version)

#### Scenario: Version selection with fallback
- **WHEN** user logs in and tenant's selected version is NOT in supported list
- **THEN** system falls back to default_menu_version

#### Scenario: Version selection with valid version
- **WHEN** user logs in and tenant's selected version IS in supported list
- **THEN** system uses tenant's selected version for menu rendering

#### Scenario: Menu version affects menu structure
- **WHEN** user logs in with menu version v2
- **THEN** system renders menu according to v2 structure (five centers: IAM/Messaging/File/Operations/AI-BI)

#### Scenario: Smooth upgrade path
- **WHEN** platform releases new menu version v3
- **THEN** existing tenants can stay on v1/v2, new tenants default to v3, each tenant can upgrade when ready

### Requirement: Operations Center Menu Structure
The system SHALL organize operations-related modules under Operations Center.

#### Scenario: Display Scheduler under Operations
- **WHEN** user views Operations Center menu
- **THEN** Scheduler (计划任务) is shown as sub-menu under Operations Center

#### Scenario: Display INP under Operations
- **WHEN** user views Operations Center menu
- **THEN** INP (内网穿透) is shown as sub-menu under Operations Center