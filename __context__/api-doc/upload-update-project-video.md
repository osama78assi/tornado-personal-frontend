# Uploading or Replacing a Project Video

Videos are stored in Cloudflare R2 using multipart upload. Because video files can be large, the upload is split into parts that are uploaded in parallel directly from the client — the backend never receives the file bytes itself.

The full flow involves four API calls:

1. Initiate the upload — get an `uploadId` and `objectName`
2. Get presigned URLs for each part
3. Upload the parts directly to R2 from the client
4. Complete the upload — assemble the parts in R2 and get the final object name
5. Attach the object name to the project

All backend API calls in this flow require authentication using the access-token
cookie. The direct R2 part uploads in step 4 use presigned URLs instead.

---

## Step 1 — Initiate the upload

`POST /api/v1/portfolio/projects/video/upload-id`

Send the MIME type of the file you are uploading. Supported types are `video/mp4`, `video/webm`, and `video/quicktime`.

```http
POST /api/v1/portfolio/projects/video/upload-id
Content-Type: application/json

{
    "contentType": "video/mp4"
}
```

The server creates an upload session in R2 and returns an `uploadId` and an `objectName`.

```json
{
    "message": "Video upload URL generated",
    "data": {
        "uploadId": "<upload-id>",
        "objectName": "project-videos/<generated-id>"
    }
}
```

**Save both values.** They are required for every subsequent step and cannot be recovered if lost. Treat the session as active until you either complete or abandon it.

---

## Step 2 — Split the file into parts

This step happens entirely on the client and involves no API call.

Divide the file into chunks. R2 requires each part except the last to be at least **5 MB**. A chunk size between 5 MB and 10 MB is a sensible default for most files.

Assign a sequential 1-based part number to each chunk: `1`, `2`, `3`, …

---

## Step 3 — Get presigned URLs for the parts

`GET /api/v1/portfolio/projects/video/parts/signed-url`

You can request URLs for all parts at once or in batches. Pass the `uploadId` and `objectName` from step 1, and the part numbers you want URLs for.

```http
GET /api/v1/portfolio/projects/video/parts/signed-url
    ?uploadId=<upload-id>
    &objectName=project-videos/<generated-id>
    &partsNumbers=1
    &partsNumbers=2
    &partsNumbers=3
```

The server returns a presigned `PUT` URL for each requested part number. Each URL is valid for one hour.

```json
{
    "message": "Video parts URLs generated successfully",
    "data": [
        { "partNumber": 1, "URL": "<presigned PUT URL for part 1>" },
        { "partNumber": 2, "URL": "<presigned PUT URL for part 2>" },
        { "partNumber": 3, "URL": "<presigned PUT URL for part 3>" }
    ]
}
```

---

## Step 4 — Upload the parts to R2

This step is a direct client-to-R2 transfer — do **not** send the file bytes to the backend.

For each part, send the chunk bytes directly to the corresponding URL using an HTTP `PUT` request. Set the `Content-Type` header to match the MIME type from step 1.

```http
PUT <presigned URL for part N>
Content-Type: video/mp4

<raw bytes of part N>
```

**Save the `ETag` response header** from each successful upload. You will need it in step 5. The ETag value may be wrapped in double quotes — keep it exactly as returned.

### Handling errors

If a part upload fails you do not need to restart the whole session. You can:

- **Retry** the failed part immediately using the same presigned URL (while it is still valid).
- **Re-request** a fresh URL from step 3 for just that part number if the original URL has expired, then retry.
- **Pause and resume** by keeping the `uploadId`, `objectName`, and the list of successfully uploaded parts with their ETags, then continue from where you left off.

There is no need to notify the backend about individual part failures.

---

## Step 5 — Complete the upload

`POST /api/v1/portfolio/projects/video/parts`

Once every part has been uploaded successfully, tell the server to assemble them. Send the `uploadId`, `objectName`, and the list of all parts with their ETags and part numbers.

```http
POST /api/v1/portfolio/projects/video/parts
Content-Type: application/json

{
    "uploadId": "<upload-id>",
    "objectName": "project-videos/<generated-id>",
    "parts": [
        { "PartNumber": 1, "ETag": "<etag from part 1>" },
        { "PartNumber": 2, "ETag": "<etag from part 2>" },
        { "PartNumber": 3, "ETag": "<etag from part 3>" }
    ]
}
```

R2 verifies the ETags, assembles the parts in order, and stores the final object. The server returns the object name.

```json
{
    "message": "Video saved successfully",
    "data": "project-videos/<generated-id>"
}
```

`data` is the final object name. Pass it to the next step.

---

## Step 6 — Attach the video to the project

`PUT /api/v1/portfolio/projects/:id/video`

Send the object name returned in step 5 as `videoObjectName`.

```http
PUT /api/v1/portfolio/projects/42/video
Content-Type: application/json

{
    "videoObjectName": "project-videos/<generated-id>"
}
```

The server records the object name in the database. If the project already had a video, the old object is deleted from R2 automatically — you do not need to handle that yourself.

```json
{
    "message": "Project video updated",
    "data": {
        "id": "42",
        "video": "project-videos/<generated-id>"
    }
}
```

The video is now attached to the project and will appear in its `video` field on future read requests.

## Authentication errors

The backend API calls in this flow use the shared authentication middleware. They can return these errors before the resource handler runs:

| Status | Code | Meaning | Client action |
| ------ | ---- | ------- | ------------- |
| `403` | `ACCESS_TOKEN_EXPIRED` | The access-token cookie is absent—normally because the access token expired—while a refresh-token cookie is present. | Call `GET /api/v1/auth/refresh`, then retry the request. |
| `403` | `ACCESS_REFRESH_TOKENS_EXPIRED` | The refresh-token cookie is absent or expired, or the access token fails verification. | Log in again. |

When the access token expires, the response is:

```json
{
    "message": "Access Token expired",
    "code": "ACCESS_TOKEN_EXPIRED"
}
```

When the refresh token expires or is missing, the response is:

```json
{
    "message": "Access and refresh token are expired. Please login again",
    "code": "ACCESS_REFRESH_TOKENS_EXPIRED"
}
```

If an access token fails verification, the server clears both authentication cookies before returning `ACCESS_REFRESH_TOKENS_EXPIRED`.
