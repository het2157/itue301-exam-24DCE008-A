# Local exam evidence

## Booking response

POST /api/v1/parcels returned HTTP 201.

{
  "trackingId": "SP-08774abb-99c6-4c51-85eb-8a5837ad94f8",
  "customerId": "6b17ccc8f1122820d5fa7b69",
  "originHubId": "6b17ca9b9529fd18728ac4a8",
  "destinationCity": "Rajkot",
  "weightKg": 2,
  "serviceType": "express",
  "charge": 135,
  "status": "booked",
  "_id": "6b17ccc8f1122820d5fa7b75",
  "createdAt": "2026-12-08T09:24:24.430Z",
  "updatedAt": "2026-12-08T09:24:24.430Z",
  "__v": 0
}

## Invalid hub ID

POST /api/v1/parcels returned HTTP 400.

{
  "success": false,
  "message": "Invalid field value or ID."
}

## Consecutive hub reads

GET /api/v1/hubs X-Cache: MISS
GET /api/v1/hubs X-Cache: HIT

## API console

~~~text
SwiftParcel API listening on port 38768
[POST] [/api/v1/auth/register] [201] [179.1 ms]
[POST] [/api/v1/auth/login] [200] [136.8 ms]
[GET] [/api/v1/hubs] [200] [9.6 ms]
[GET] [/api/v1/hubs] [200] [1.7 ms]
[NOTIFY] start 2026-12-08T09:24:24.399Z SP-2d66f0e6-1bf8-4741-947a-f3a5cbdbb217
[POST] [/api/v1/parcels] [201] [17.7 ms]
[PATCH] [/api/v1/parcels/6b17ccc8f1122820d5fa7b6f/cancel] [200] [13.2 ms]
[NOTIFY] start 2026-12-08T09:24:24.432Z SP-08774abb-99c6-4c51-85eb-8a5837ad94f8
[POST] [/api/v1/parcels] [201] [11.4 ms]
[POST] [/api/v1/parcels] [400] [3.7 ms]
[NOTIFY] done 2026-12-08T09:24:26.414Z SP-2d66f0e6-1bf8-4741-947a-f3a5cbdbb217
[NOTIFY] done 2026-12-08T09:24:26.440Z SP-08774abb-99c6-4c51-85eb-8a5837ad94f8
~~~

## MongoDB Parcel document

{
  "_id": "6b17ccc8f1122820d5fa7b75",
  "trackingId": "SP-08774abb-99c6-4c51-85eb-8a5837ad94f8",
  "customerId": "6b17ccc8f1122820d5fa7b69",
  "originHubId": "6b17ca9b9529fd18728ac4a8",
  "destinationCity": "Rajkot",
  "weightKg": 2,
  "serviceType": "express",
  "charge": 135,
  "status": "booked",
  "createdAt": "2026-12-08T09:24:24.430Z",
  "updatedAt": "2026-12-08T09:24:24.430Z",
  "__v": 0
}