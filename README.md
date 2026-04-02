# Finance Backend API

## Setup
1. Install dependencies:
npm install

2. Start server:
node index.js

## APIs

### Users
POST /users - create user  
GET /users - get all users  

### Records
POST /records - create record (admin only)  
GET /records - get records (admin, analyst)  
PUT /records/:id - update (admin)  
DELETE /records/:id - delete (admin)  

### Summary
GET /summary - financial summary  

## Roles
- Viewer: can only view
- Analyst: view + summary
- Admin: full access

## Features
- Role-based access control
- Financial data management
- Summary analytics
- Input validation

## Assumptions
- Role is passed in headers
- No authentication implemented