# SwiftParcel database verification

The checks ran through the Express API against an isolated local MongoDB database on 8 December 2026.

| Check | Observed result |
| --- | --- |
| Hub seed and origin validation | Three hubs were seeded. Booking from the inactive hub, an unknown hub or a malformed hub ID returned HTTP 400. |
| Server pricing | With a submitted charge of 999, a 2 kg booking returned ₹90 for the default standard service and ₹135 for express. Both bookings returned HTTP 201 and distinct tracking IDs. |
| Customer history | The owner received both parcels, newest first, with the origin hub name and city. Another customer received an empty list. MongoDB contained the compound index on customerId ascending and createdAt descending. |
| Delivery updates | The API accepted each successive step through delivery. Skipping a step or moving backward returned HTTP 400. |
| Cancellation | The owner could cancel a booked parcel. Cancelling it again or cancelling an in-transit parcel returned HTTP 400. |

## Database error responses

Registering the same email twice returned HTTP 409 on the second request.

```json
{"success":false,"message":"Email already registered."}
```

Registering with a whitespace-only name returned HTTP 400 after Mongoose trimmed and validated the field.

```json
{"success":false,"message":"Validation failed.","errors":["Path `name` is required."]}
```
