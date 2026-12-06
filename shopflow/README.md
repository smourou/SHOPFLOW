# ShopFlow — Marketplace B2C

Plateforme e-commerce complète avec rôles ADMIN / SELLER / CUSTOMER.

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Backend | Java 21, Spring Boot 3.2, Spring Security 6, JWT |
| Base de données | H2 (dev) / PostgreSQL (prod) |
| ORM | Spring Data JPA / Hibernate |
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Auth | JWT access token (15min) + refresh token (7j) |
| Docs API | Swagger UI via springdoc-openapi |

## Prérequis

- Java 21+
- Maven 3.9+
- Node.js 18+
- npm ou yarn

## Lancement rapide (développement)

### Backend

```bash
cd shopflow/backend
mvn spring-boot:run
```

Le backend démarre sur **http://localhost:8085**

- Swagger UI : http://localhost:8085/swagger-ui.html
- H2 Console : http://localhost:8085/h2-console (JDBC URL: `jdbc:h2:mem:shopflowdb`)

### Frontend

```bash
cd shopflow/frontend
npm install
npm run dev
```

Le frontend démarre sur **http://localhost:3000**

### Demarrage auto sur ports libres (Windows / PowerShell)

```powershell
cd shopflow
powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
```

Ce script:
- choisit automatiquement un port libre pour le backend (a partir de 8080),
- choisit automatiquement un port libre pour le frontend (a partir de 3000),
- lance les deux services avec la bonne URL API cote frontend.

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin | admin@shopflow.com | Admin123! |
| Seller | seller@shopflow.com | Seller123! |
| Customer | customer@shopflow.com | Customer123! |

## Coupons de démonstration

| Code | Type | Valeur |
|------|------|--------|
| WELCOME10 | Pourcentage | 10% |
| SAVE20 | Montant fixe | €20 |

## Variables d'environnement

### Backend (application.yml)
```yaml
application:
  jwt:
    secret: <base64-encoded-256bit-key>
    access-token-expiration: 900000    # 15 min
    refresh-token-expiration: 604800000 # 7 jours
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Production (PostgreSQL)

```bash
# Démarrer avec le profil prod
mvn spring-boot:run -Dspring-boot.run.profiles=prod \
  -DDB_USERNAME=shopflow \
  -DDB_PASSWORD=yourpassword
```

## Architecture

```
shopflow/
├── backend/
│   └── src/main/java/com/shopflow/
│       ├── config/          # Security, JWT, Swagger, DataSeeder
│       ├── controller/      # REST Controllers
│       ├── service/         # Business logic
│       ├── repository/      # Spring Data JPA
│       ├── entity/          # JPA Entities
│       ├── dto/             # Request/Response DTOs
│       ├── mapper/          # Entity <-> DTO
│       ├── exception/       # GlobalExceptionHandler
│       └── enums/           # Role, OrderStatus, CouponType
└── frontend/
    └── src/
        ├── app/             # Next.js App Router pages
        ├── components/      # Reusable UI components
        ├── lib/             # API client, auth helpers
        ├── store/           # Zustand state management
        └── types/           # TypeScript interfaces
```

## Endpoints principaux

| Méthode | Endpoint | Accès |
|---------|----------|-------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/refresh | Public |
| GET | /api/products | Public |
| GET | /api/products/{id} | Public |
| POST | /api/products | SELLER/ADMIN |
| GET | /api/cart | CUSTOMER |
| POST | /api/orders | CUSTOMER |
| GET | /api/dashboard/admin | ADMIN |
| GET | /api/dashboard/seller | SELLER |

Voir la documentation complète sur Swagger UI.
