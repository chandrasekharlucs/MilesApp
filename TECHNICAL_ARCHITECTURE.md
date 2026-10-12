# Miles EV – Technical Architecture & Backend Design

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER (React Native + Web)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐   │
│  │  Mobile App  │  │   Web App    │  │  Offline Sync (AsyncStorage) │  │
│  │ (iOS/Android)│  │  (Responsive)│  │  (Redux/Zustand state)      │  │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬─────────────┘   │
└─────────┼──────────────────┼────────────────────┼──────────────────┘
          │                  │                    │
          └──────────────────┴────────────────────┘
                      │
    ┌─────────────────▼──────────────────┐
    │   API Gateway (Kong + Auth0)       │
    │  - Rate limiting: 1000 req/min    │
    │  - JWT token validation            │
    │  - Request/Response logging        │
    └─────────┬──────────────────────────┘
              │
    ┌─────────▼──────────────────────────────────────────────────────┐
    │              MICROSERVICES LAYER (Node.js/Express)             │
    ├──────────────────────────────────────────────────────────────┤
    │                                                                │
    │  ┌──────────────────┐  ┌──────────────────┐  ┌────────────┐  │
    │  │ Booking Service  │  │ User Service     │  │ AI Service │  │
    │  │ - Reservations   │  │ - Auth/Profile   │  │ - Route ML │  │
    │  │ - Notifications  │  │ - Garage Mgmt    │  │ - Recommnd │  │
    │  │ - Payment sync   │  │ - Wallet         │  │ - Predict  │  │
    │  └──────────────────┘  └──────────────────┘  └────────────┘  │
    │                                                                │
    │  ┌──────────────────┐  ┌──────────────────┐  ┌────────────┐  │
    │  │Charger Service   │  │Marketplace Svc   │  │Analytics   │  │
    │  │ - Real-time sync │  │ - Service listings
│  │ - Availability  │  │ - Ratings/reviews │  │ - Events   │  │
    │  │ - Network APIs   │  │ - Contractor mgmt│  │ - Metrics  │  │
    │  └──────────────────┘  └──────────────────┘  └────────────┘  │
    │                                                                │
    └────────┬────────────────────────────────────────────┬─────────┘
             │                                            │
    ┌────────▼─────────────────────────────────────┐    │
    │      DATA LAYER (PostgreSQL + Redis)         │    │
    ├──────────────────────────────────────────────┤    │
    │                                              │    │
    │  ┌─────────────────┐  ┌──────────────────┐ │    │
    │  │  Primary DB     │  │  Cache Layer     │ │    │
    │  │  - Users        │  │  (Redis Cluster) │ │    │
    │  │  - Reservations │  │  - Session tokens│ │ ┌──▼────────────┐
    │  │  - Chargers     │  │  - Rate limits   │ │ │ Event Stream  │
    │  │  - Transactions │  │  - Charger data  │ │ │ (Kafka/Redis) │
    │  │  - Reviews      │  │  - Cache @ 5min  │ │ │ (For analytics│
    │  │  - Services     │  │    TTL           │ │ │  & ML)        │
    │  └─────────────────┘  └──────────────────┘ │ └───────────────┘
    │                                            │
    └────────────────────────────────────────────┘
             │                            │
    ┌────────▼──────────────────────────▼──────────┐
    │   EXTERNAL INTEGRATIONS                      │
    ├───────────────────────────────────────────┤
    │                                            │
    │  • Charger Networks:                        │
    │    - Electrify America (REST)              │
    │    - EVgo (REST)                            │
    │    - ChargePoint (REST)                     │
    │                                            │
    │  • Payment Gateways:                        │
    │    - Stripe (Standard)                      │
    │    - Square (Backup)                        │
    │                                            │
    │  • Location Services:                       │
    │    - Google Maps API                        │
    │    - Mapbox (Backup)                        │
    │                                            │
    │  • Smart Home:                              │
    │    - Tesla API (Powerwall)                  │
    │    - SolarEdge API                          │
    │                                            │
    │  • Cloud Storage:                           │
    │    - AWS S3 (Files)                         │
    │    - ImageKit CDN (Photos)                  │
    │                                            │
    └────────────────────────────────────────────┘
```

---

## Database Schema (PostgreSQL)

### Users & Authentication

```sql
-- Core user data
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255),
  full_name VARCHAR(100),
  avatar_url VARCHAR(500),

  -- Auth0 social login
  auth0_id VARCHAR(100),
  google_id VARCHAR(100),

  -- Profile
  date_of_birth DATE,
  preferred_language VARCHAR(10),
  timezone VARCHAR(50),

  -- Preferences
  notification_push BOOLEAN DEFAULT true,
  notification_email BOOLEAN DEFAULT true,
  preferred_charger_networks TEXT[], -- ['electrify_america', 'evgo']
  max_charging_cost_tolerance DECIMAL(5,2), -- e.g., $1.00/min max

  -- Audit
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP NULL
);

-- Vehicles in user's garage
CREATE TABLE vehicles (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),

  -- Vehicle details
  make VARCHAR(50),
  model VARCHAR(50),
  year INT,
  license_plate VARCHAR(20),
  vin VARCHAR(50),

  -- Battery specs
  battery_capacity_kwh DECIMAL(4,1), -- e.g., 75.0 kWh
  battery_usable_kwh DECIMAL(4,1),

  -- EV type
  ev_type ENUM('bev', 'phev', 'hev'), -- Battery, Plug-in Hybrid, Hybrid

  -- Status
  is_primary BOOLEAN DEFAULT false,
  current_soc_percent DECIMAL(5,2), -- State of Charge
  estimated_range_miles DECIMAL(5,1),

  -- Telemetry (synced from vehicle API if available)
  last_synced_at TIMESTAMP,
  tire_pressure_psi DECIMAL(4,1),
  odometer_miles INT,

  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- RFID cards for tap-to-charge
CREATE TABLE rfid_cards (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  nfc_uid VARCHAR(50) UNIQUE NOT NULL, -- NFC chip UID

  card_nickname VARCHAR(50), -- "My Tesla Card"
  card_type ENUM('physical', 'virtual'),

  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP,
  last_used_at TIMESTAMP
);
```

### Charging & Reservations

```sql
-- Real-time charger availability
CREATE TABLE chargers (
  id VARCHAR(100) PRIMARY KEY, -- Network-specific ID
  network_id VARCHAR(50), -- 'electrify_america', 'evgo', etc.
  ext_id VARCHAR(100), -- External ID from network

  -- Location
  station_name VARCHAR(200),
  address VARCHAR(500),
  latitude DECIMAL(8,6),
  longitude DECIMAL(9,6),

  -- Specs
  max_power_kw INT, -- e.g., 350
  connector_types TEXT[], -- ['ccs', 'chademo', 'level2']
  available_connectors INT,
  total_connectors INT,

  -- Status
  is_operational BOOLEAN,
  availability_status ENUM('available', 'partial', 'full', 'offline'),
  last_checked_at TIMESTAMP,

  -- Pricing
  price_per_minute DECIMAL(5,3),
  price_per_kwh DECIMAL(5,3),
  pricing_type ENUM('per_minute', 'per_kwh', 'subscription'),

  -- Metadata
  amenities TEXT[],
  parking_available BOOLEAN,
  restroom_available BOOLEAN,
  rating DECIMAL(3,2),
  review_count INT,

  created_at TIMESTAMP,
  synced_at TIMESTAMP
);

-- Reservations / Bookings
CREATE TABLE reservations (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  charger_id VARCHAR(100) NOT NULL REFERENCES chargers(id),
  vehicle_id UUID NOT NULL REFERENCES vehicles(id),

  -- Timing
  reserved_at TIMESTAMP,
  scheduled_start_time TIMESTAMP,
  scheduled_end_time TIMESTAMP,

  -- Payment
  estimated_cost DECIMAL(8,2),
  actual_cost DECIMAL(8,2),
  payment_status ENUM('pending', 'authorized', 'charged', 'refunded'),
  payment_method_id VARCHAR(100), -- Stripe payment method

  -- Status
  status ENUM('reserved', 'active', 'completed', 'cancelled'),
  cancellation_reason VARCHAR(200),

  -- Compliance
  confirmation_code VARCHAR(10),
  qr_code_url VARCHAR(500),

  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- Active charging sessions
CREATE TABLE charging_sessions (
  id UUID PRIMARY KEY,
  reservation_id UUID REFERENCES reservations(id),

  -- Session timing
  started_at TIMESTAMP,
  ended_at TIMESTAMP,

  -- Energy metrics
  kwh_delivered DECIMAL(6,2),
  initial_soc_percent DECIMAL(5,2),
  final_soc_percent DECIMAL(5,2),

  -- Cost
  session_cost DECIMAL(8,2),

  -- Vehicle telemetry snapshot
  vehicle_telemetry_start JSONB, -- {temp_outside, battery_health, etc}
  vehicle_telemetry_end JSONB,

  created_at TIMESTAMP
);

-- Payment transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),

  transaction_type ENUM('charge', 'refund', 'wallet_topup', 'reversal'),
  amount DECIMAL(10,2),
  currency VARCHAR(3),

  charging_session_id UUID REFERENCES charging_sessions(id),

  -- Payment gateway
  stripe_transaction_id VARCHAR(100),
  payment_status ENUM('pending', 'completed', 'failed'),

  created_at TIMESTAMP,
  settled_at TIMESTAMP
);

-- Wallet / Pre-paid balance
CREATE TABLE wallets (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),

  balance_cents INT DEFAULT 0, -- Store in cents to avoid float issues
  currency VARCHAR(3) DEFAULT 'USD',

  last_topup_at TIMESTAMP,
  total_topups_ever DECIMAL(10,2),
  total_spent_ever DECIMAL(10,2),

  updated_at TIMESTAMP
);
```

### Marketplace (Services)

```sql
-- Service providers (mechanics, electricians, etc.)
CREATE TABLE service_providers (
  id UUID PRIMARY KEY,

  -- Business info
  business_name VARCHAR(200),
  business_email VARCHAR(100),
  business_phone VARCHAR(20),

  -- Location
  service_area_zipcodes INTEGER[],
  service_radius_miles INT,

  -- Expertise
  service_types TEXT[], -- ['diagnostics', 'installation', 'repair']
  certifications TEXT[], -- ['tesla_certified', 'evgo_partner']

  -- Verification
  background_check_status ENUM('pending', 'approved', 'rejected'),
  insurance_verified BOOLEAN,
  license_verified BOOLEAN,

  -- Ratings
  average_rating DECIMAL(3,2),
  review_count INT,

  -- Onboarding
  stripe_connect_id VARCHAR(100),
  verification_submitted_at TIMESTAMP,
  created_at TIMESTAMP
);

-- Services offered
CREATE TABLE services (
  id UUID PRIMARY KEY,
  provider_id UUID NOT NULL REFERENCES service_providers(id),

  -- Service details
  service_name VARCHAR(200),
  description TEXT,
  category ENUM('diagnostics', 'installation', 'maintenance', 'inspection'),

  -- Pricing
  base_price DECIMAL(8,2),
  price_type ENUM('fixed', 'hourly'),

  -- Availability
  available_monday BOOLEAN,
  available_tuesday BOOLEAN,
  ... (each day)
  earliest_available_time TIME,
  latest_available_time TIME,

  created_at TIMESTAMP
);

-- Marketplace bookings
CREATE TABLE service_bookings (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  service_id UUID NOT NULL REFERENCES services(id),
  vehicle_id UUID REFERENCES vehicles(id),

  -- Scheduling
  requested_date DATE,
  preferred_time_start TIME,
  preferred_time_end TIME,

  confirmed_date DATE,
  confirmed_time_start TIME,
  confirmed_time_end TIME,

  -- Status
  status ENUM('requested', 'accepted', 'in_progress', 'completed', 'cancelled'),

  -- Pricing
  quoted_price DECIMAL(8,2),
  final_price DECIMAL(8,2),

  -- Review
  user_review_id UUID REFERENCES service_reviews(id),

  created_at TIMESTAMP
);

-- Service reviews
CREATE TABLE service_reviews (
  id UUID PRIMARY KEY,
  booking_id UUID NOT NULL REFERENCES service_bookings(id),

  rating INT CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  photos_urls TEXT[],

  verified_purchase BOOLEAN,
  helpful_count INT DEFAULT 0,
  unhelpful_count INT DEFAULT 0,

  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### Analytics & Events

```sql
-- Event log (for analytics, ML training, debugging)
CREATE TABLE events (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),

  event_type VARCHAR(50), -- 'charger_searched', 'reservation_made', 'review_posted'
  event_data JSONB, -- Flexible schema: {charger_id, distance_miles, ...}

  session_id VARCHAR(100), -- Group events per user session
  ip_address INET,
  user_agent VARCHAR(500),

  created_at TIMESTAMP,
  INDEX idx_user_created (user_id, created_at),
  INDEX idx_event_type_created (event_type, created_at)
);

-- Daily metrics snapshot
CREATE TABLE daily_metrics (
  date DATE PRIMARY KEY,

  total_users INT,
  active_users INT, -- DAU
  new_users INT,

  total_reservations INT,
  successful_chargesSessions INT,

  total_revenue_cents INT,
  average_session_kwh DECIMAL(5,2),
  average_session_cost DECIMAL(8,2),

  created_at TIMESTAMP
);
```

---

## API Endpoints

### User & Auth

```
POST   /auth/register                 (email, password)
POST   /auth/login                    (email, password) → JWT
POST   /auth/refresh                  (refresh_token) → new JWT
POST   /auth/logout                   (JWT)

GET    /users/me                      (JWT) → user profile
PUT    /users/me                      (JWT, {...updates})
GET    /users/me/vehicles             (JWT) → garage list
POST   /users/me/vehicles             (JWT, {...vehicle_data})
DELETE /users/me/vehicles/{id}        (JWT)

GET    /users/me/wallet               (JWT) → balance
POST   /users/me/wallet/topup         (JWT, amount) → Stripe checkout
GET    /users/me/transactions         (JWT, ?limit=20&offset=0) → paginated list
```

### Chargers

```
GET    /chargers                      (?lat, ?lng, ?radius=5, ?network=electrify_america)
GET    /chargers/{id}                 → full details
GET    /chargers/{id}/availability    → real-time status

POST   /chargers/{id}/favorite        (JWT)
DELETE /chargers/{id}/favorite        (JWT)

GET    /chargers/search               (?query, ?min_power, ?max_price, ?amenities=[...])
```

### Reservations

```
POST   /reservations                  (JWT, {charger_id, vehicle_id, start_time})
GET    /reservations                  (JWT) → user's reservations
GET    /reservations/{id}             (JWT) → details
PATCH  /reservations/{id}             (JWT, {status: 'cancelled'})

POST   /reservations/{id}/confirm-qr  (JWT, qr_code_scanned_at)
POST   /reservations/{id}/start-charge (JWT)
POST   /reservations/{id}/stop-charge  (JWT)
```

### Marketplace

```
GET    /services                      (?service_type, ?zipcode, ?max_distance=10)
GET    /services/{id}                 → provider details
GET    /services/{id}/reviews         → paginated reviews

POST   /service-bookings              (JWT, {service_id, vehicle_id, requested_date})
GET    /service-bookings              (JWT) → user's bookings
POST   /service-bookings/{id}/review  (JWT, {rating, review_text, photos: [...]})
```

### Analytics (For Premium users)

```
GET    /analytics/trips               (JWT) → trip history, costs, emissions
GET    /analytics/charging-patterns   (JWT) → heatmap of charging times
GET    /analytics/vehicles/{id}/health (JWT) → battery degradation, maintenance alerts
```

---

## Caching Strategy (Redis)

```redis
# Session tokens (30 min TTL)
SET user:{userId}:token "{jwt_payload}" EX 1800

# Charger availability (5 min TTL, updated frequently)
SET charger:{chargerId}:availability "{availability_json}" EX 300

# User preferences (1 day TTL)
SET user:{userId}:preferences "{preferences_json}" EX 86400

# Rate limits (1 min window)
INCR user:{userId}:api_calls:{minute}
EXPIRE user:{userId}:api_calls:{minute} 60

# Leaderboard (daily)
ZADD leaderboard:reviewers:daily {score} {user_id}  # sorted by helpful reviews
```

---

## Deployment & Devops

### Docker Containerization

```dockerfile
# Backend service
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
HEALTHCHECK --interval=30s --timeout=3s CMD node healthcheck.js
EXPOSE 5000
CMD ["node", "server.js"]
```

### Infrastructure (AWS)

```yaml
Components:
  - API Gateway: Kong (API versioning, rate limiting)
  - Container Orchestration: ECS Fargate (serverless containers)
  - Database: RDS PostgreSQL Multi-AZ (high availability)
  - Cache: ElastiCache Redis Cluster (session + charger data)
  - Storage: S3 + CloudFront CDN
  - Monitoring: CloudWatch + DataDog

Scaling:
  - Auto-scaling policy: Scale up if CPU > 70% for 2 min
  - Min replicas: 3 (per region)
  - Max replicas: 20 (per region)
  - Regional deployment: US-East, US-West, EU
```

### CI/CD Pipeline (GitHub Actions)

```yaml
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm install
      - run: npm run lint
      - run: npm run test
      - run: npm run build

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to ECS
        run: aws ecs update-service --cluster miles-prod --service app --force-new-deployment
```

---

## Security

### Authentication & Authorization

- **OAuth2 + JWT**: Auth0 integration for social login
- **Token Rotation**: 15 min access token, 7-day refresh token
- **MFA**: Optional TOTP for sensitive operations (payment, profile changes)

### Data Protection

- **Encryption in Transit**: TLS 1.3 for all API calls
- **Encryption at Rest**: RDS encryption enabled, S3 object encryption
- **PII Hashing**: Passwords hashed with bcrypt (10+ rounds), phone numbers encrypted

### API Security

- **Rate Limiting**: 1000 req/min per authenticated user, 10 req/min per IP for public endpoints
- **Input Validation**: JSON schema validation on all POST/PUT requests
- **CORS**: Whitelist origins, reject unknown domains
- **SQL Injection**: Parameterized queries (Sequelize/TypeORM)

---

## Monitoring & Alerts

```yaml
Key Metrics:
  - API response time (p50, p95, p99): Alert if p95 > 1000ms
  - Error rate: Alert if > 1%
  - Database connection pool: Alert if > 80% utilization
  - Cache hit rate: Target 95%+
  - Transaction success rate: Target 99.5%+

Dashboards:
  - Real-time user requests per second
  - Charger availability sync status (% up-to-date)
  - Payment processing latency
  - ML model prediction accuracy
```

---

## Conclusion

This architecture is designed to scale from 50K to 10M+ users. The modular microservices approach allows independent scaling of each component. Redis caching ensures sub-100ms API responses, while PostgreSQL handles persistent storage with multi-region failover.

The data layer supports both operational queries (fast) and analytical queries (ML training, reporting) via read replicas.
