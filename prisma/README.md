# Database Seed Script

This directory contains the Prisma schema and seed script for the election system.

## Test Data

The seed script populates the database with test data including:

### Users
- 1 Admin user
  - Email: admin@example.com
  - Password: admin123
  - Role: ADMIN

- 10 Voter users
  - Email: voter1@example.com through voter10@example.com
  - Password: password123
  - Role: VOTER

### Elections
- Past Election (completed 15 days ago)
  - 3 candidates
  - All voters have voted

- Active Election (started 5 days ago, ends in 10 days)
  - 4 candidates
  - 5 voters have already voted

- Upcoming Election (starts in 15 days)
  - 3 candidates
  - No votes yet

## Running the Seed Script

To populate your database with this test data, run:

```bash
# Generate Prisma client first if you haven't already
npx prisma generate

# Run the seed script
npm run seed
```

## Viewing the Data

You can view the seeded data using Prisma Studio:

```bash
npx prisma studio
```

This will open a web interface where you can browse and manage the database. 