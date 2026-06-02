# Sequence Diagrams

## Student Registration

```mermaid
sequenceDiagram
    participant S as Student Browser
    participant API as Auth Controller
    participant Svc as Auth Service
    participant Repo as User Repository
    participant DB as Database
    participant Audit as Audit Service

    S->>API: POST /api/auth/register (multipart)
    API->>API: Validate input + upload image
    API->>Svc: register(userData)
    Svc->>Repo: findByEmail(email)
    Repo->>DB: SELECT user
    alt Email exists
        Svc-->>API: 409 Conflict
        API-->>S: Email already exists
    else New email
        Svc->>Svc: bcrypt.hash(password)
        Svc->>Repo: create(STUDENT role)
        Repo->>DB: INSERT user
        Svc->>Audit: log(USER_CREATION)
        Svc-->>API: public user
        API-->>S: 201 Created
    end
```

## Login & JWT Issuance

```mermaid
sequenceDiagram
    participant U as User Browser
    participant API as Auth Controller
    participant Svc as Auth Service
    participant Repo as User Repository
    participant JWT as JWT Utils
    participant Audit as Audit Service

    U->>API: POST /api/auth/login {email, password}
    API->>Svc: login(email, password)
    Svc->>Repo: findByEmail(email)
    Svc->>Svc: bcrypt.compare(password, hash)
    alt Invalid or inactive
        API-->>U: 401 / 403
    else Valid
        Svc->>Repo: updateLastLogin()
        Svc->>Audit: log(LOGIN)
        Svc->>JWT: signToken({userId, email, role})
        JWT-->>Svc: JWT string
        Svc-->>API: {token, user}
        API-->>U: 200 + Set-Cookie + token
    end
```

## Protected Admin API Request

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant MW as Auth Middleware
    participant RBAC as Role Guard
    participant API as Admin Controller
    participant Svc as Admin Service

    A->>MW: GET /api/admin/users + Bearer JWT
    MW->>MW: verifyToken()
    alt Invalid token
        MW-->>A: 401 Unauthorized
    else Valid token
        MW->>RBAC: authorize(ADMIN)
        alt role !== ADMIN
            RBAC-->>A: 403 Forbidden
        else ADMIN
            RBAC->>API: next()
            API->>Svc: getUsers(filters)
            Svc-->>API: paginated users
            API-->>A: 200 JSON
        end
    end
```

## Student Accessing Admin Route (Denied)

```mermaid
sequenceDiagram
    participant S as Student Browser
    participant FE as ProtectedRoute
    participant MW as Auth Middleware
    participant RBAC as Role Guard

    S->>FE: Navigate to /admin
    FE->>FE: user.role === STUDENT
    FE-->>S: Redirect /unauthorized

    S->>MW: GET /api/admin/users
    MW->>RBAC: authorize(ADMIN)
    RBAC-->>S: 403 Forbidden
```
