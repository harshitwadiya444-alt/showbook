# HTTP Status Code Updates - Diffs

## File 1: bookingController.js

### Change 1: createBooking - User not authenticated (Line 36-40)
```diff
- return res.json({
+ return res.status(401).json({
    success: false,
    message: "User not authenticated.",
  });
```

### Change 2: createBooking - Missing required fields (Line 43-48)
```diff
- return res.json({
+ return res.status(400).json({
    success: false,
    message: "showId and selectedSeats are required.",
  });
```

### Change 3: createBooking - Seats not available (Line 51-55)
```diff
- return res.json({
+ return res.status(409).json({
    success: false,
    message: "Selected seats are not available.",
  });
```

### Change 4: createBooking - Show not found (Line 58-63)
```diff
- return res.json({
+ return res.status(404).json({
    success: false,
    message: "Show not found.",
  });
```

### Change 5: createBooking - Razorpay keys missing (Line 85-90)
```diff
- return res.json({
+ return res.status(500).json({
    success: false,
    message: "Razorpay keys are missing in server/.env",
  });
```

### Change 6: createBooking - Success response (Line 109-116)
```diff
- res.json({
+ res.status(201).json({
    success: true,
    message: "Razorpay order created successfully.",
    bookingId: booking._id,
    order,
    movieTitle: showData.movie.title,
  });
```

### Change 7: createBooking - Server error catch (Line 118-123)
```diff
  } catch (error) {
    console.log("CREATE BOOKING ERROR:", error.message);

-   res.json({
+   res.status(500).json({
      success: false,
      message: error.message,
    });
```

### Change 8: verifyRazorpayPayment - Missing data (Line 134-139)
```diff
- return res.json({
+ return res.status(400).json({
    success: false,
    message: "Payment verification data missing.",
  });
```

### Change 9: verifyRazorpayPayment - Invalid signature (Line 160-164)
```diff
- return res.json({
+ return res.status(402).json({
    success: false,
    message: "Payment verification failed.",
  });
```

### Change 10: verifyRazorpayPayment - Booking not found (Line 169-173)
```diff
- return res.json({
+ return res.status(404).json({
    success: false,
    message: "Booking not found.",
  });
```

### Change 11: verifyRazorpayPayment - Success response (Line 186-191)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    message: "Payment verified successfully.",
  });
```

### Change 12: verifyRazorpayPayment - Server error catch (Line 192-197)
```diff
  } catch (error) {
    console.log("VERIFY PAYMENT ERROR:", error.message);

-   res.json({
+   res.status(500).json({
      success: false,
      message: error.message,
    });
```

### Change 13: getOccupiedSeats - Show not found (Line 204-208)
```diff
- return res.json({
+ return res.status(404).json({
    success: false,
    message: "Show not found.",
  });
```

### Change 14: getOccupiedSeats - Server error catch (Line 216-221)
```diff
  } catch (error) {
    console.log(error.message);

-   res.json({
+   res.status(500).json({
      success: false,
      message: error.message,
    });
```

---

## File 2: adminController.js

### Change 1: isAdmin - Success response (Line 8)
```diff
- res.json({ success: true, isAdmin: true });
+ res.status(200).json({ success: true, isAdmin: true });
```

### Change 2: getDashboardData - Success response (Line 28)
```diff
- res.json({ success: true, dashboardData });
+ res.status(200).json({ success: true, dashboardData });
```

### Change 3: getDashboardData - Server error (Line 31-32)
```diff
- res.json({ success: false, message: error.message }); 
+ res.status(500).json({ success: false, message: error.message }); 
```

### Change 4: getAllShows - Success response (Line 46)
```diff
- res.json({ success: true, shows });
+ res.status(200).json({ success: true, shows });
```

### Change 5: getAllShows - Server error (Line 49-50)
```diff
- res.json({ success: false, message: error.message });
+ res.status(500).json({ success: false, message: error.message });
```

### Change 6: getAllBookings - Success response (Line 62)
```diff
- res.json({ success: true, bookings });
+ res.status(200).json({ success: true, bookings });
```

### Change 7: getAllBookings - Server error (Line 65-66)
```diff
- res.json({ success: false, message: error.message });
+ res.status(500).json({ success: false, message: error.message });
```

---

## File 3: userController.js

### Change 1: syncUser - Not authenticated (Line 14-18)
```diff
- return res.json({
+ return res.status(401).json({
    success: false,
    message: "User not authenticated",
  });
```

### Change 2: syncUser - Success response (Line 33-37)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    message: "User synced successfully",
  });
```

### Change 3: syncUser - Server error (Line 38-42)
```diff
  } catch (error) {
    console.error(error);
-   res.json({
+   res.status(500).json({
      success: false,
      message: error.message,
    });
```

### Change 4: getUserBookings - Success response (Line 56)
```diff
- res.json({ success: true, bookings });
+ res.status(200).json({ success: true, bookings });
```

### Change 5: getUserBookings - Server error (Line 59-60)
```diff
- res.json({ success: false, message: error.message });
+ res.status(500).json({ success: false, message: error.message });
```

### Change 6: updateFavorite - Success response (Line 86-89)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    message: "Favorite movies updated",
  });
```

### Change 7: updateFavorite - Server error (Line 90-93)
```diff
  } catch (error) {
    console.error(error.message);
-   res.json({ success: false, message: error.message });
+   res.status(500).json({ success: false, message: error.message });
  }
```

### Change 8: getFavorites - Success response (Line 104-107)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    movies,
  });
```

### Change 9: getFavorites - Server error (Line 108-112)
```diff
  } catch (error) {
    console.error(error.message);
-   res.json({
+   res.status(500).json({
      success: false,
      message: error.message,
    });
```

---

## File 4: middleware/auth.js

### Change 1: protectAdmin - Not authorized (Line 9-11)
```diff
- return res.json({ success: false, message: "not authorized" });
+ return res.status(403).json({ success: false, message: "Forbidden" });
```

### Change 2: protectAdmin - Error catch (Line 14)
```diff
- return res.json({ success: false, message: "not authorized" });
+ return res.status(403).json({ success: false, message: "Forbidden" });
```

---

## File 5: controllers/showController.js

### Change 1: getNowPlayingMovies - Missing API key (Line 55-59)
```diff
- return res.json({
+ return res.status(500).json({
    success: false,
    message: "TMDB_API_KEY is missing in server/.env",
  });
```

### Change 2: getNowPlayingMovies - Success response (Line 61-65)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    movies: data.results,
  });
```

### Change 3: getNowPlayingMovies - Server error (Line 66-73)
```diff
- res.json({
+ res.status(500).json({
    success: false,
    message: "Failed to fetch now playing movies from TMDB",
    error: error.message,
    code: error.code,
  });
```

### Change 4: addShow - Missing required fields (Line 81-86)
```diff
- return res.json({
+ return res.status(400).json({
    success: false,
    message: "movieId, showsInput and showPrice are required.",
  });
```

### Change 5: addShow - No show times (Line 131-135)
```diff
- return res.json({
+ return res.status(400).json({
    success: false,
    message: "Please select at least one show time.",
  });
```

### Change 6: addShow - Success response (Line 147-151)
```diff
- res.json({
+ res.status(201).json({
    success: true,
    message: "Show Added successfully.",
  });
```

### Change 7: addShow - Server error (Line 152-159)
```diff
- res.json({
+ res.status(500).json({
    success: false,
    message: "Failed to add show.",
    error: error.message,
    code: error.code,
  });
```

### Change 8: getShows - Success response (Line ~185)
```diff
- res.json({
+ res.status(200).json({
    success: true,
    movies: Array.from(uniqueShows.values()),
  });
```

### Change 9: getShows - Server error
```diff
- res.json({
+ res.status(500).json({
    success: false,
    message: error.message,
  });
```

### Change 10: getShow - Success response
```diff
- res.json({
+ res.status(200).json({
    success: true,
    show: showsData,
  });
```

### Change 11: getShow - Server error
```diff
- res.json({
+ res.status(500).json({
    success: false,
    message: error.message,
  });
```

---

## HTTP Status Code Reference

| Code | Use Case |
|------|----------|
| **200** | ✅ Successful GET/PUT request |
| **201** | ✅ Successful POST/creation |
| **204** | ✅ Successful DELETE (no content) |
| **400** | ❌ Bad request (missing/invalid data) |
| **401** | ❌ Unauthorized (not authenticated) |
| **402** | ❌ Payment required (payment failed) |
| **403** | ❌ Forbidden (not authorized) |
| **404** | ❌ Not found (resource doesn't exist) |
| **409** | ❌ Conflict (seat already booked) |
| **500** | ❌ Server error (internal error) |

---

## Summary

- **Total files to update:** 5
- **Total changes:** ~45+ status code updates
- **No business logic changes**
- **No flow changes**
- **All integrations preserved**
