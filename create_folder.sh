#!/bin/bash

# Create backend API route directories (root-level app directory)
mkdir -p app/api/auth/\[...nextauth\]
mkdir -p app/api/transfers/\[id\]/cancel
mkdir -p app/api/transfers/\[id\]/approve
mkdir -p app/api/transfers/\[id\]/csv
mkdir -p app/api/users/\[id\]
mkdir -p app/api/stores/\[id\]
mkdir -p app/api/drugs/\[id\]
mkdir -p app/api/batches/\[id\]

# Create frontend page directories (root-level app router)
mkdir -p app/\(auth\)/login
mkdir -p app/\(auth\)/register
mkdir -p app/\(dashboard\)/transfers/new
mkdir -p app/\(dashboard\)/transfers/\[id\]
mkdir -p app/\(dashboard\)/inventory
mkdir -p app/\(dashboard\)/users

# Create library and utility directories (root-level)
mkdir -p lib/validations
mkdir -p lib/services

# Create component directories (root-level)
mkdir -p components/ui
mkdir -p components/forms
mkdir -p components/tables
mkdir -p components/charts
mkdir -p components/dashboard

# Create styles directory (if using global CSS)


# Create placeholder files for all pages, API routes, lib files, etc.
touch app/\(auth\)/login/page.tsx
touch app/\(auth\)/register/page.tsx
touch app/\(dashboard\)/layout.tsx
touch app/\(dashboard\)/page.tsx
touch app/\(dashboard\)/transfers/page.tsx
touch app/\(dashboard\)/transfers/new/page.tsx
touch app/\(dashboard\)/transfers/\[id\]/page.tsx
touch app/\(dashboard\)/inventory/page.tsx
touch app/\(dashboard\)/users/page.tsx
touch app/api/auth/\[...nextauth\]/route.ts
touch app/api/transfers/route.ts
touch app/api/transfers/\[id\]/route.ts
touch app/api/transfers/\[id\]/cancel/route.ts
touch app/api/transfers/\[id\]/approve/route.ts
touch app/api/transfers/\[id\]/csv/route.ts
touch app/api/users/route.ts
touch app/api/users/\[id\]/route.ts
touch app/api/stores/route.ts
touch app/api/stores/\[id\]/route.ts
touch app/api/drugs/route.ts
touch app/api/drugs/\[id\]/route.ts
touch app/api/batches/route.ts
touch app/api/batches/\[id\]/route.ts
touch lib/prisma.ts
touch lib/auth.ts
touch lib/auth-helpers.ts
touch lib/validations/transfer.ts
touch lib/validations/user.ts
touch lib/validations/store.ts
touch lib/validations/drug.ts
touch lib/validations/batch.ts
touch lib/services/transferService.ts
touch lib/services/userService.ts
touch lib/services/storeService.ts
touch lib/services/drugService.ts
touch lib/services/batchService.ts
touch lib/utils.ts


echo "✅ Folder structure and placeholder files created (root-level app directory)!"