# Authentication Setup Guide

This backend supports **two authentication methods**:
- **Local Authentication**: Email + Password (with bcrypt hashing)
- **OAuth 42**: School 42 API integration

## Database Migration

Before running the backend, apply the migration to create the users table:

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Navigate to **SQL Editor** → **New Query**
3. Copy and paste the contents of `backend/supabase/migrations/001_users.sql`
4. Click **Run**

The migration creates:
- `users` table with password hashing support
- `user_follows` table for follower relationships
- Automatic `updated_at` timestamp management
- Index on username, email, and provider_id

## Environment Variables

Update `.env` in the backend directory:

### Essential Variables

```env
# JWT Configuration
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OAuth 42 (Optional)
OAUTH_42_CLIENT_ID=your-client-id
OAUTH_42_CLIENT_SECRET=your-client-secret
OAUTH_42_REDIRECT_URI=http://localhost:3000/api/auth/42/callback
```

## OAuth 42 Setup

### Step 1: Register Application

1. Go to https://profile.intra.42.fr/oauth/applications
2. Click **"New Application"**
3. Fill in the form:
   - **Name**: Lycend (or your app name)
   - **Redirect URI**: `http://localhost:3000/api/auth/42/callback` (for local development)
   - **Scopes**: Select `public`, `projects`, `profile`, `cursus_users`

4. Copy the **UID** (Client ID) and **Secret** to your `.env`

### Step 2: Update Environment Variables

```env
OAUTH_42_CLIENT_ID=your-uid-from-42
OAUTH_42_CLIENT_SECRET=your-secret-from-42
OAUTH_42_REDIRECT_URI=http://localhost:3000/api/auth/42/callback
```

### Step 3: Frontend Integration

On your frontend, implement two login flows:

#### Local Login
```typescript
// Via GraphQL mutation
mutation Login($loginDto: LoginDto!) {
  login(loginDto: $loginDto) {
    access_token
    user_id
    email
    username
    auth_provider
  }
}
```

#### OAuth 42 Login
```typescript
// Step 1: Get authorization URL
query {
  oauth42AuthorizationUrl
}

// Step 2: User clicks the link and authorizes
// Step 3: Handle callback with code
mutation OAuth42Callback($callbackDto: OAuth42CallbackDto!) {
  oauth42Callback(callbackDto: $callbackDto) {
    access_token
    user_id
    email
    username
    auth_provider
  }
}
```

## Local Authentication

### Sign Up

```typescript
mutation Signup($signupDto: SignupDto!) {
  signup(signupDto: $signupDto) {
    access_token
    user_id
    email
    username
    auth_provider
  }
}
```

**Request Example:**
```json
{
  "signupDto": {
    "email": "user@example.com",
    "username": "myusername",
    "password": "SecurePassword123",
    "display_name": "My Display Name"
  }
}
```

### Login

```typescript
mutation Login($loginDto: LoginDto!) {
  login(loginDto: $loginDto) {
    access_token
    user_id
    email
    username
    auth_provider
  }
}
```

**Request Example:**
```json
{
  "loginDto": {
    "email": "user@example.com",
    "password": "SecurePassword123"
  }
}
```

## Backend Architecture

### AuthService Methods

- **`signup(signupDto)`**: Create new local account with hashed password
- **`login(loginDto)`**: Authenticate with email and password
- **`getOAuth42AuthorizationUrl()`**: Generate 42 OAuth authorization URL
- **`handleOAuth42Callback(code)`**: Exchange OAuth code for JWT token
- **`verifyToken(token)`**: Decode and verify JWT token
- **`getUserById(userId)`**: Fetch user profile

### Password Security

Passwords are hashed using **bcrypt** with salt rounds = 10:
- Never stored in plain text
- Verified using `bcrypt.compare()` during login
- OAuth users have `password_hash = null`

### OAuth User Linking

When a user signs up with OAuth 42:
1. Check if user with same `provider_id` exists → return existing user
2. Check if email already exists → update with OAuth info
3. Create new user if needed → handle username collisions

## Database Schema

### users table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT, -- NULL for OAuth users
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  public_playlists_count INTEGER DEFAULT 0,
  is_online BOOLEAN DEFAULT false,
  last_seen_at TIMESTAMPTZ,
  currently_playing TEXT,
  auth_provider TEXT DEFAULT 'local', -- 'local' or '42'
  provider_id TEXT, -- OAuth provider user ID
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
```

## Testing

### Local Auth - GraphQL Example

```graphql
mutation {
  signup(signupDto: {
    email: "test@example.com"
    username: "testuser"
    password: "Password123"
    display_name: "Test User"
  }) {
    access_token
    user_id
    email
    username
  }
}
```

### OAuth 42 - GraphQL Example

```graphql
query {
  oauth42AuthorizationUrl
}

mutation {
  oauth42Callback(callbackDto: {
    code: "code-from-42-redirect"
  }) {
    access_token
    user_id
    email
    username
    auth_provider
  }
}
```

## Troubleshooting

### "Email or username already exists"
- Check if the email/username is already registered
- Use a unique email for testing

### "Invalid email or password"
- Verify credentials are correct
- Check that user is registered with 'local' provider

### "User registered with 42. Please use that method to login"
- User was registered via OAuth 42
- Redirect to OAuth login instead

### OAuth token is invalid
- Check `OAUTH_42_CLIENT_ID` and `OAUTH_42_CLIENT_SECRET`
- Verify redirect URI matches in 42 dashboard
- Token may have expired

## Frontend Integration Example

```typescript
// Login with email/password
async function localLogin(email: string, password: string) {
  const response = await fetch('http://localhost:3000/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `
        mutation Login($loginDto: LoginDto!) {
          login(loginDto: $loginDto) {
            access_token
            user_id
            email
          }
        }
      `,
      variables: {
        loginDto: { email, password }
      }
    })
  });
  
  const { data } = await response.json();
  localStorage.setItem('access_token', data.login.access_token);
  return data.login;
}

// OAuth 42 redirect
async function startOAuth42Login() {
  const response = await fetch('http://localhost:3000/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query { oauth42AuthorizationUrl }`
    })
  });
  
  const { data } = await response.json();
  window.location.href = data.oauth42AuthorizationUrl;
}

// Handle OAuth callback
async function handleOAuth42Callback(code: string) {
  const response = await fetch('http://localhost:3000/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `
        mutation OAuth42Callback($callbackDto: OAuth42CallbackDto!) {
          oauth42Callback(callbackDto: $callbackDto) {
            access_token
            user_id
            email
          }
        }
      `,
      variables: {
        callbackDto: { code }
      }
    })
  });
  
  const { data } = await response.json();
  localStorage.setItem('access_token', data.oauth42Callback.access_token);
  return data.oauth42Callback;
}
```

## Security Recommendations

1. **Change `JWT_SECRET`** in production to a strong, random value
2. **Use HTTPS** for OAuth redirects in production
3. **Set `OAUTH_42_REDIRECT_URI`** to your production domain
4. **Implement rate limiting** on login endpoints
5. **Add CSRF protection** for form submissions
6. **Store tokens securely** in frontend (httpOnly cookies recommended)
7. **Validate email format** before processing
8. **Implement account recovery** for local auth users
