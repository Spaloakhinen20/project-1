# Business Management App Backend

A simple Node.js and Express backend for the Business Management App with in-memory data storage.

## Features

- ✅ Express server with CORS and JSON parsing
- ✅ RESTful API endpoints for customers and sales
- ✅ In-memory data storage (no database required)
- ✅ Error handling and validation
- ✅ Dashboard statistics endpoint
- ✅ Clean, well-commented code

## API Endpoints

### Customers
- `GET /customers` - Get all customers
- `POST /add-customer` - Add a new customer

### Sales
- `GET /sales` - Get all sales
- `POST /add-sale` - Add a new sale

### Utility
- `GET /` - API information
- `GET /stats` - Get dashboard statistics

## Setup Instructions

### Prerequisites
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the server:**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Server will start on port 3000**
   - API available at: `http://localhost:3000`

## API Usage Examples

### Add a Customer
```bash
curl -X POST http://localhost:3000/add-customer \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "phone": "123-456-7890"}'
```

### Get All Customers
```bash
curl http://localhost:3000/customers
```

### Add a Sale
```bash
curl -X POST http://localhost:3000/add-sale \
  -H "Content-Type: application/json" \
  -d '{"product": "Laptop", "price": 999.99, "quantity": 2, "customer": "John Doe"}'
```

### Get All Sales
```bash
curl http://localhost:3000/sales
```

### Get Dashboard Statistics
```bash
curl http://localhost:3000/stats
```

## Frontend Integration

The `api-service.js` file provides a complete frontend service for connecting to this backend:

```javascript
// Import the API service
const apiService = new ApiService('http://localhost:3000');

// Get all customers
const customers = await apiService.getCustomers();

// Add a new customer
const newCustomer = await apiService.addCustomer({
    name: 'John Doe',
    phone: '123-456-7890'
});

// Get all sales
const sales = await apiService.getSales();

// Add a new sale
const newSale = await apiService.addSale({
    product: 'Laptop',
    price: 999.99,
    quantity: 2,
    customer: 'John Doe'
});
```

## Data Models

### Customer
```json
{
    "id": 1,
    "name": "John Doe",
    "phone": "123-456-7890",
    "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Sale
```json
{
    "id": 1,
    "product": "Laptop",
    "price": 999.99,
    "quantity": 2,
    "customer": "John Doe",
    "total": 1999.98,
    "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### Statistics
```json
{
    "totalCustomers": 5,
    "totalSales": 10,
    "totalRevenue": 15000.00,
    "averageSaleValue": 1500.00
}
```

## Error Handling

All API responses follow a consistent format:

### Success Response
```json
{
    "success": true,
    "data": [...],
    "count": 5
}
```

### Error Response
```json
{
    "success": false,
    "message": "Error description",
    "error": "Detailed error message"
}
```

## Development Notes

- **Data Storage**: Uses in-memory arrays for simplicity. Data is lost when server restarts.
- **No Database**: Perfect for development and testing. For production, consider MongoDB, PostgreSQL, etc.
- **CORS Enabled**: Frontend can connect from any origin (development only).
- **Validation**: Basic input validation for required fields and data types.
- **Logging**: Console logging for debugging and monitoring.

## Next Steps for Production

1. **Add Database**: Replace in-memory storage with MongoDB or PostgreSQL
2. **Authentication**: Add user authentication and authorization
3. **Validation**: Add more robust input validation
4. **Testing**: Add unit tests and integration tests
5. **Environment Variables**: Use .env files for configuration
6. **Rate Limiting**: Add rate limiting to prevent abuse
7. **Logging**: Add proper logging with Winston or similar

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, you can:
- Change the port in server.js: `const PORT = 3001;`
- Kill the process using the port: `npx kill-port 3000`

### CORS Issues
If you get CORS errors in the browser:
- Make sure the backend server is running
- Check that the frontend is making requests to the correct URL
- Verify the CORS middleware is properly configured

### Connection Refused
- Ensure the backend server is running
- Check that you're using the correct port (default: 3000)
- Verify the API endpoint URL is correct

## License

MIT License - Feel free to use this code for your projects!
