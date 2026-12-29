## ADDED Requirements

### Requirement: Remove Private Module Frontend Entries
The system SHALL remove frontend menu entries for private business modules.

#### Scenario: Remove mini-program menu
- **WHEN** module cleanup is applied
- **THEN** mini-program related menu entries are removed from navigation

#### Scenario: Remove warehouse menu
- **WHEN** module cleanup is applied
- **THEN** warehouse related menu entries are removed from navigation

#### Scenario: Remove distribution menu
- **WHEN** module cleanup is applied
- **THEN** distribution related menu entries are removed from navigation

#### Scenario: Remove crawler menu
- **WHEN** module cleanup is applied
- **THEN** crawler related menu entries are removed from navigation

#### Scenario: Remove market menu
- **WHEN** module cleanup is applied
- **THEN** market related menu entries are removed from navigation

### Requirement: Configuration-driven Menu
The system SHALL use configuration to control menu visibility.

#### Scenario: Menu configuration
- **WHEN** menu is rendered
- **THEN** menu items are filtered based on configuration (not physical deletion)

#### Scenario: Re-enable hidden module
- **WHEN** admin enables previously hidden module
- **THEN** module menu entry reappears in navigation

### Requirement: Route Guard
The system SHALL protect routes that should not be accessible.

#### Scenario: Access disabled module route
- **WHEN** user directly accesses URL of disabled module
- **THEN** system redirects to "No Permission" page or shows disabled state

#### Scenario: API access for disabled module
- **WHEN** user attempts to call API of disabled module
- **THEN** API returns module disabled error