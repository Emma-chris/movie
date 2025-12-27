# Favorites API Documentation

This document provides examples for using the Favorites API endpoints.

## Base URL

- **With `/api` prefix**: `http://localhost:5000/api/favorites`
- **Without `/api` prefix**: `http://localhost:5000/favorites` (public routes)

## Authentication

All routes support optional authentication via Bearer token:

```javascript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}
```

---

## GET /favorites

Retrieve all favorite movies for the authenticated user.

### Example Request

```javascript
fetch("http://localhost:5000/favorites", {
  method: "GET",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
})
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```

### Example Response (Success)

```json
{
  "favorites": [
    {
      "id": 550,
      "title": "Fight Club",
      "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
      "release_date": "1999-10-15",
      "vote_average": 8.4
    }
  ]
}
```

---

## POST /favorites

Add a movie to favorites.

### Example Request

```javascript
const movie = {
  id: 550,
  title: "Fight Club",
  poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  release_date: "1999-10-15",
  vote_average: 8.4,
};

fetch("http://localhost:5000/favorites", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(movie),
})
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```

### Example Response (Success)

```json
{
  "message": "Saved",
  "favorites": [
    {
      "id": 550,
      "title": "Fight Club",
      "poster_path": "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
      "release_date": "1999-10-15",
      "vote_average": 8.4
    }
  ]
}
```

### Example Response (Duplicate)

```json
{
  "message": "Movie already in favorites"
}
```

---

## DELETE /favorites/:id

Remove a movie from favorites by **TMDB movie ID** (not MongoDB \_id).

### Example Request

```javascript
const movieId = 550; // The TMDB movie ID to remove

fetch(`http://localhost:5000/favorites/${movieId}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
})
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((err) => console.error(err));
```

### Example Response (Success)

```json
{
  "message": "Deleted",
  "favorites": []
}
```

### Example Response (Not Found)

```json
{
  "message": "Movie not found in favorites"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "message": "Movie object with an id or title is required"
}
```

### 401 Unauthorized

```json
{
  "message": "No token, authorization denied"
}
```

### 404 Not Found

```json
{
  "message": "User not found"
}
```

### 500 Server Error

```json
{
  "message": "Server error"
}
```

---

## Complete Example: Managing Favorites

```javascript
// Assuming you have a token from login/signup
const token = "your-jwt-token-here";
const baseURL = "http://localhost:5000/favorites";

// Helper function for authenticated requests
async function favoritesAPI(endpoint, method = "GET", body = null) {
  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${baseURL}${endpoint}`, options);
  return response.json();
}

// Get all favorites
const favorites = await favoritesAPI("");
console.log("My favorites:", favorites);

// Add a favorite
const movie = {
  id: 550,
  title: "Fight Club",
  poster_path: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
  release_date: "1999-10-15",
  vote_average: 8.4,
};
const added = await favoritesAPI("", "POST", movie);
console.log("Added:", added);

// Remove a favorite
const removed = await favoritesAPI("/550", "DELETE");
console.log("Removed:", removed);
```
