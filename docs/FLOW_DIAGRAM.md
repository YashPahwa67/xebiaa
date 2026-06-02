# Flow Diagrams

## Application Flow Overview

```mermaid
flowchart TD
    Start([User visits app]) --> AuthCheck{Authenticated?}
    AuthCheck -->|No| Public{Public route?}
    Public -->|Register| Reg[Registration Page]
    Public -->|Login| Login[Login Page]
    Reg --> RegAPI[POST /api/auth/register]
    RegAPI --> RegOK{Success?}
    RegOK -->|Yes| Login
    RegOK -->|No| Reg

    Public -->|Other| Login
    Login --> LoginAPI[POST /api/auth/login]
    LoginAPI --> LoginOK{Valid credentials?}
    LoginOK -->|No| Login
    LoginOK -->|Yes| RoleCheck{Role?}

    AuthCheck -->|Yes| RoleRoute{Role matches route?}
    RoleRoute -->|No| Unauth[Unauthorized Page]
    RoleRoute -->|Yes| Dashboard

    RoleCheck -->|ADMIN| AdminDash[Admin Dashboard]
    RoleCheck -->|STUDENT| StudentDash[Student Dashboard]

    AdminDash --> AdminOps[Manage Users / Metrics / Export]
    StudentDash --> StudentOps[View/Edit Profile / Change Password]
```

## RBAC Authorization Flow

```mermaid
flowchart TD
    Request[Incoming Request] --> HasToken{JWT present?}
    HasToken -->|No| R401[401 Unauthorized]
    HasToken -->|Yes| Verify{Token valid?}
    Verify -->|No| R401
    Verify -->|Yes| ExtractRole[Extract role from payload]
    ExtractRole --> RouteType{Route type?}

    RouteType -->|Public| Allow[Allow]
    RouteType -->|Student API| StudentRole{role in STUDENT, ADMIN?}
    StudentRole -->|No| R403[403 Forbidden]
    StudentRole -->|Yes| Allow

    RouteType -->|Admin API| AdminRole{role === ADMIN?}
    AdminRole -->|No| R403
    AdminRole -->|Yes| Allow

    RouteType -->|Frontend /admin| FEAdmin{user.role === ADMIN?}
    FEAdmin -->|No| Redirect[Redirect /unauthorized]
    FEAdmin -->|Yes| Allow

    RouteType -->|Frontend /student| FEStudent{user.role === STUDENT?}
    FEStudent -->|No| Redirect
    FEStudent -->|Yes| Allow
```

## User Status Lifecycle (Admin)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Registration / Admin creates user
    ACTIVE --> INACTIVE: Admin deactivates
    INACTIVE --> ACTIVE: Admin activates
    ACTIVE --> [*]: Admin deletes user
    INACTIVE --> [*]: Admin deletes user

    note right of INACTIVE
        Inactive users cannot login (403)
    end note
```

## Registration Data Flow

```mermaid
flowchart LR
    Form[Registration Form] --> Validate[Client Validation]
    Validate --> Multipart[FormData + Image]
    Multipart --> API[Auth API]
    API --> Multer[Multer: save file]
    Multer --> Validator[express-validator]
    Validator --> Service[Auth Service]
    Service --> Hash[BCrypt hash]
    Hash --> DB[(SQLite DB)]
    DB --> Audit[(Audit Logs)]
```
