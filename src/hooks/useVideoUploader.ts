import type { UploadFile } from "antd";
import type { RcFile } from "antd/es/upload";
import { useRef, useState } from "react";
import type { MessageInstance } from "antd/es/message/interface";

import {
    completeVideoUpload,
    getVideoPartsSignedUrls,
    initiateVideoUpload,
} from "../api/project";
import { isApiError } from "../api/types";
import type { VideoPart } from "../api/project/types";
import {
    isSupportedVideoType,
    supportedVideoTypes,
} from "../api/project/types";
import axios from "axios";

// 15 MB per chunk — well above the R2 minimum of 5 MB
const CHUNK_SIZE = 15 * 1024 * 1024;

// Number of parts to upload concurrently
const CONCURRENCY = 5;

type UseVideoUploaderArgs = {
    message: MessageInstance;
};

export function useVideoUploader({ message }: UseVideoUploaderArgs) {
    const [submittingVideo, setSubmittingVideo] = useState(false);
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoFileList, setVideoFileList] = useState<UploadFile[]>([]);
    const [videoError, setVideoError] = useState<string | null>(null);

    // True when parts failed or completion failed and the user can resume with retry
    const [needsRetry, setNeedsRetry] = useState(false);

    // Cache the completed object name so a re-submit after a downstream failure
    // doesn't re-upload the entire video
    const completedObjectNameRef = useRef<string | null>(null);

    // Session and progress refs let retry resume exactly where the upload stopped
    const sessionRef = useRef<{ uploadId: string; objectName: string } | null>(
        null,
    );

    const totalPartsRef = useRef(0);

    // Every part that reached R2 with its ETag — needed to assemble the final object
    const completedPartsRef = useRef<VideoPart[]>([]);

    // Parts that still need uploading. Seeded with every part number when the
    // session starts and shrunk by each successful pass — so at any moment it is
    // exactly the list retry() has to upload, with nothing left to recompute
    const pendingPartNumbersRef = useRef<number[]>([]);

    function resetProgress() {
        sessionRef.current = null;
        totalPartsRef.current = 0;
        completedPartsRef.current = [];
        pendingPartNumbersRef.current = [];
        completedObjectNameRef.current = null;
        setNeedsRetry(false);
    }

    // Prevent Ant Design from uploading automatically
    function handleVideoBeforeUpload(file: RcFile) {
        resetProgress();
        setVideoFile(file);
        setVideoFileList([
            {
                uid: file.uid,
                name: file.name,
                size: file.size,
                type: file.type,
                originFileObj: file,
            },
        ]);

        return false;
    }

    function handleVideoRemove() {
        resetProgress();
        setVideoFile(null);
        setVideoFileList([]);
    }

    // Slice the chunk bytes for one part out of the selected file
    function sliceChunk(partNumber: number): Blob {
        const start = (partNumber - 1) * CHUNK_SIZE;

        return videoFile!.slice(start, start + CHUNK_SIZE);
    }

    // Upload one chunk to its presigned URL and return the ETag header
    async function uploadChunk(
        partNumber: number,
        url: string,
    ): Promise<VideoPart> {
        try {
            console.info(
                `[uploading chunk] the chunk with part number ${partNumber} is getting uploaded...`,
            );

            const chunk = sliceChunk(partNumber);

            const response = await axios.put(url, chunk, {
                headers: { "Content-Type": videoFile!.type },
            });

            // ETag may be wrapped in quotes — keep it as-is
            const etag = response.headers["etag"] as string;

            if (!etag)
                throw new Error(`No ETag returned for part ${partNumber}`);

            console.info(
                `[chunk uploaded] the chunk with part number ${partNumber} is uploaded`,
            );

            return { PartNumber: partNumber, ETag: etag.replaceAll('"', '') };
        } catch (err) {
            console.info(
                `[chunk uplaod failed] the chunk with part number ${partNumber} has failed to get uploaded`,
            );
            console.error(err);

            throw err;
        }
    }

    // Abstracted part uploader — receives part numbers, fetches their signed URLs,
    // uploads the chunks in concurrency-bounded batches, records successes in the
    // ref, and returns the part numbers that failed
    async function uploadParts(partNumbers: number[]): Promise<number[]> {
        const session = sessionRef.current!;

        const urlsRes = await getVideoPartsSignedUrls(
            session.uploadId,
            session.objectName,
            partNumbers,
        );

        // A URL-fetch failure means none of these parts could even start —
        // throw so the caller marks all of them as failed
        if (isApiError(urlsRes)) {
            console.error("Failed to get video part URLs:", urlsRes);

            throw new Error(
                typeof urlsRes.message === "string"
                    ? urlsRes.message
                    : "Something went wrong",
            );
        }

        // Map between part number and the URL
        const urlMap = new Map(
            urlsRes.data.map(function ({ partNumber, URL }) {
                return [partNumber, URL] as [number, string];
            }),
        );

        const failed: number[] = [];

        // Start uploading with bounded concurrently
        for (
            let batchStart = 0;
            batchStart < partNumbers.length;
            batchStart += CONCURRENCY
        ) {
            // Take a slice
            const batch = partNumbers.slice(
                batchStart,
                batchStart + CONCURRENCY,
            );

            // Upload their chunkes and get the etag for each one
            const results = await Promise.allSettled(
                batch.map((partNumber) =>
                    uploadChunk(partNumber, urlMap.get(partNumber)!),
                ),
            );

            results.forEach(function (result, index) {
                if (result.status === "fulfilled") {
                    completedPartsRef.current.push({
                        PartNumber: result.value.PartNumber,
                        ETag: result.value.ETag,
                    });
                } else {
                    failed.push(batch[index]);
                }
            });
        }

        return failed;
    }

    // Attempt the given parts twice (one automatic retry), then persist whatever
    // still fails into the ref so retry() can resume them later.
    // The pending-list update lives in exactly one place at the bottom so no
    // code path can ever bypass it — a stale list means re-uploading everything
    async function attemptWithAutoRetry(
        partNumbers: number[],
    ): Promise<number[]> {
        let failed: number[];

        try {
            failed = await uploadParts(partNumbers);
        } catch (error) {
            console.error("Failed to prepare video part uploads:", error);

            failed = [...partNumbers];
        }

        // Automatic second pass over whatever the first pass didn't finish,
        // with freshly signed URLs — skipped entirely when nothing failed
        if (failed.length > 0) {
            try {
                failed = await uploadParts(failed);
            } catch (error) {
                console.error(
                    "Failed to prepare video part retry uploads:",
                    error,
                );
            }
        }

        // Single update point — after this line the pending list is exactly the
        // parts still missing: empty when everything reached R2
        pendingPartNumbersRef.current = failed;

        return failed;
    }

    // Sort the recorded parts and ask the backend to assemble them into the final object
    async function finishUpload(): Promise<string | null> {
        const session = sessionRef.current!;

        const parts = [...completedPartsRef.current].sort(function (a, b) {
            return a.PartNumber - b.PartNumber;
        });

        const completeRes = await completeVideoUpload(
            session.uploadId,
            session.objectName,
            parts,
        );

        if (isApiError(completeRes)) {
            console.error("Failed to complete video upload:", completeRes);

            const msg =
                typeof completeRes.message === "string"
                    ? completeRes.message
                    : "Something went wrong";

            message.error(msg);
            setVideoError(msg);
            setNeedsRetry(true);

            return null;
        }

        completedObjectNameRef.current = completeRes.data;
        setNeedsRetry(false);

        return completedObjectNameRef.current;
    }

    // Upload whatever parts are still pending, then finish the upload.
    // The pending list lives in failedPartNumbersRef — it starts as every part
    // and attemptWithAutoRetry rewrites it to whatever survives each pass
    async function runPartsAndFinish(): Promise<string | null> {
        const pendingParts = pendingPartNumbersRef.current;

        if (pendingParts.length > 0) {
            const stillFailed = await attemptWithAutoRetry(pendingParts);

            if (stillFailed.length > 0) {
                const msg =
                    "Some video parts failed to upload. Use retry to continue the upload.";

                message.error(msg);
                setVideoError(msg);
                setNeedsRetry(true);

                return null;
            }
        }

        // An empty pending list means every part reached R2 — this also covers the
        // case where a previous attempt finished the parts but failed at completion
        return finishUpload();
    }

    async function upload(): Promise<string | null> {
        setVideoError(null);

        // Return cached result if the multipart upload already completed
        if (completedObjectNameRef.current) {
            return completedObjectNameRef.current;
        }

        if (videoFile === null) {
            const msg = "The video file is required";

            message.error(msg);
            setVideoError(msg);
            return null;
        }

        if (!isSupportedVideoType(videoFile.type)) {
            const types = supportedVideoTypes();
            const msg = `Video type must be one of ${types.slice(0, -1).join(", ")}, or ${types.at(-1)}`;

            message.error(msg);
            setVideoError(msg);
            return null;
        }

        setSubmittingVideo(true);

        try {
            // An existing session means a previous attempt stopped partway —
            // resume it instead of re-uploading the parts that already succeeded
            if (!sessionRef.current) {
                const sessionRes = await initiateVideoUpload(
                    videoFile.type as any,
                );

                if (isApiError(sessionRes)) {
                    console.error(
                        "Failed to initiate video upload:",
                        sessionRes,
                    );

                    const msg =
                        typeof sessionRes.message === "string"
                            ? sessionRes.message
                            : "Something went wrong";

                    message.error(msg);
                    setVideoError(msg);
                    return null;
                }

                sessionRef.current = sessionRes.data;
                totalPartsRef.current = Math.ceil(videoFile.size / CHUNK_SIZE);

                // Every part starts as pending — each successful pass shrinks this list
                pendingPartNumbersRef.current = Array.from(
                    { length: totalPartsRef.current },
                    function (_, index) {
                        return index + 1;
                    },
                );

                console.info(
                    `[video divided] the video is divided into ${totalPartsRef.current} chunks with part numbers: ${pendingPartNumbersRef.current.join(", ")}`,
                );
            }

            return await runPartsAndFinish();
        } catch (err) {
            console.error("Unexpected error during video upload:", err);

            const msg = "Something went wrong. Please try again.";

            message.error(msg);
            setVideoError(msg);

            // The session survives unexpected errors, so retry can still resume it
            if (sessionRef.current) setNeedsRetry(true);

            return null;
        } finally {
            setSubmittingVideo(false);
        }
    }

    // Resume an interrupted upload — uploads only the parts that are still missing
    // and then completes the multipart upload
    async function retry(): Promise<string | null> {
        setVideoError(null);

        if (completedObjectNameRef.current) {
            return completedObjectNameRef.current;
        }

        if (!videoFile || !sessionRef.current) {
            const msg = "There is no interrupted upload to retry";

            message.error(msg);
            setVideoError(msg);
            setNeedsRetry(false);
            return null;
        }

        setSubmittingVideo(true);

        try {
            return await runPartsAndFinish();
        } catch (err) {
            console.error("Unexpected error while retrying video upload:", err);

            const msg = "Something went wrong. Please try again.";

            message.error(msg);
            setVideoError(msg);
            setNeedsRetry(true);

            return null;
        } finally {
            setSubmittingVideo(false);
        }
    }

    return {
        submittingVideo,
        videoFile,
        videoFileList,
        videoError,
        needsRetry,
        handleVideoBeforeUpload,
        handleVideoRemove,
        upload,
        retry,
    };
}
