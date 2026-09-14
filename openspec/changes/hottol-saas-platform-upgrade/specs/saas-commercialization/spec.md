## ADDED Requirements

### Requirement: Package Management
The system SHALL support package (套餐) management with resource quotas and capability switches.

#### Scenario: Create package
- **WHEN** platform admin creates package with name, resource quotas, capability flags
- **THEN** package is created with specified configuration and default status

#### Scenario: Assign package to tenant
- **WHEN** tenant admin subscribes to package
- **THEN** tenant's package is updated, quotas are applied, capabilities are enabled

#### Scenario: Upgrade package
- **WHEN** tenant upgrades to higher tier package
- **THEN** new quotas and capabilities take effect immediately, price difference is calculated

### Requirement: Quota Management
The system SHALL enforce resource quotas per tenant based on subscribed package.

#### Scenario: Define quota limits
- **WHEN** platform admin defines quota for resource type (SMS/email/storage/API calls)
- **THEN** quota limit is stored and enforced at tenant level

#### Scenario: Check quota before operation
- **WHEN** tenant attempts resource consumption
- **THEN** system checks current usage against quota limit, rejects if exceeded

#### Scenario: Quota usage query
- **WHEN** tenant queries quota usage
- **THEN** system returns current usage, limit, and percentage for each resource type

### Requirement: Usage Metering
The system SHALL record and aggregate resource usage per tenant.

#### Scenario: Record usage event
- **WHEN** tenant consumes billable resource (send SMS, upload file, call API)
- **THEN** usage event is recorded with tenant, resource, quantity, timestamp

#### Scenario: Daily aggregation
- **WHEN** system processes daily usage data
- **THEN** usage is aggregated by tenant + resource + day for billing

### Requirement: Threshold Alert
The system SHALL send alerts when usage exceeds configured thresholds.

#### Scenario: 80% threshold alert
- **WHEN** tenant usage reaches 80% of quota
- **THEN** notification is sent to tenant admin about approaching limit

#### Scenario: 100% threshold alert
- **WHEN** tenant usage exceeds quota
- **THEN** notification is sent and configured policy (block/continue) is applied

### Requirement: Billing
The system SHALL support prepaid billing with overage charges.

#### Scenario: Prepaid balance
- **WHEN** tenant adds funds to prepaid balance
- **THEN** balance is credited and transaction is recorded

#### Scenario: Overage charge
- **WHEN** tenant with no prepaid balance exceeds quota with overage policy
- **THEN** usage is allowed and charged against future prepaid balance

#### Scenario: Balance deduction
- **WHEN** tenant consumes overage resource
- **THEN** cost is calculated and deducted from prepaid balance

### Requirement: Billing Statement
The system SHALL generate monthly billing statements with detailed consumption.

#### Scenario: Generate monthly statement
- **WHEN** billing cycle completes (monthly)
- **THEN** statement is generated with resource usage breakdown and total amount

#### Scenario: View statement
- **WHEN** tenant views billing statement
- **THEN** system displays statement with detailed consumption per resource type

#### Scenario: Export statement
- **WHEN** tenant exports billing statement
- **THEN** system generates PDF/Excel with full billing details