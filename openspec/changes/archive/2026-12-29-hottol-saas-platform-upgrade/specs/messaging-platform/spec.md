## ADDED Requirements

### Requirement: Unified Send API
The system SHALL provide a unified message sending interface that abstracts SMS/SES/Push channels.

#### Scenario: Send message via unified API
- **WHEN** caller invokes Send(channel, template, receivers, payload)
- **THEN** message is routed to appropriate channel adapter based on channel parameter

#### Scenario: Channel disabled
- **WHEN** message sent via disabled channel
- **THEN** operation is rejected with channel disabled error

### Requirement: Template Engine
The system SHALL support message templates with variable injection and versioning.

#### Scenario: Create template
- **WHEN** admin creates template with name, channel, content, variables
- **THEN** template is created with version 1 and active status

#### Scenario: Update template
- **WHEN** admin updates active template
- **THEN** new version is created, old version archived, new version becomes active

#### Scenario: Preview template
- **WHEN** admin previews template with sample data
- **THEN** system renders template with provided variables and shows preview result

### Requirement: Channel Management
The system SHALL support visual configuration of message channels.

#### Scenario: Configure SMS channel
- **WHEN** admin configures SMS channel with provider credentials
- **THEN** channel is saved with encrypted credentials and connection test is performed

#### Scenario: Configure SES channel
- **WHEN** admin configures SES channel with email domain and credentials
- **THEN** domain verification is initiated and channel status shows pending until verified

### Requirement: Webhook Callback
The system SHALL support webhook callbacks for message delivery status events.

#### Scenario: Register webhook
- **WHEN** user registers webhook URL for message events
- **THEN** webhook is created with URL, events, and signing secret

#### Scenario: Webhook delivery
- **WHEN** message delivery status changes (success/failure/rejection)
- **THEN** webhook is triggered with signed payload containing event details

### Requirement: Failure Retry
The system SHALL implement retry mechanism with exponential backoff for failed messages.

#### Scenario: Retry failed message
- **WHEN** message fails with retryable error
- **THEN** system schedules retry with incremental delay and max retry count

#### Scenario: Dead letter queue
- **WHEN** message exceeds max retry count
- **THEN** message is moved to dead letter queue for manual intervention

### Requirement: Channel Circuit Breaker
The system SHALL implement circuit breaker pattern for channel failover.

#### Scenario: Primary channel failure
- **WHEN** primary channel fails with threshold exceeded
- **THEN** system switches to backup channel automatically

#### Scenario: Channel recovery
- **WHEN** failed channel recovers (health check passes)
- **THEN** system switches back to primary channel after configured stability period