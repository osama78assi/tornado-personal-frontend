import type { UploadFile } from "antd";
import type { RcFile } from "antd/es/upload";
import { useRef, useState } from "react";
import { isApiError, type ApiError, type ApiResponse } from "../api/types";
import type { MessageInstance } from "antd/es/message/interface";

type FileResponseType = {
    objectName: string;
    url: string;
    contentType: string;
};

type useFileUploaderArgs = {
    getSignedUrl(
        contentType: string,
    ): Promise<ApiResponse<FileResponseType> | ApiError>;
    uploadFile(url: string, file: File, contentType: string): Promise<any>;
    isSupportedFileType(type: string): boolean;
    supportedTypes(): string[];
    message: MessageInstance;
};

export function useFileUploader({
    getSignedUrl,
    isSupportedFileType,
    uploadFile,
    supportedTypes,
    message,
}: useFileUploaderArgs) {
    const [submittingFile, setSubmittingFile] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [fileList, setFileList] = useState<UploadFile[]>([]);
    const [fileError, setFileError] = useState<string | null>(null);

    // Reuse the uploaded object if creating fails after the file was already sent to R2
    const fileObjectNameRef = useRef<string | null>(null);

    // Prevent Ant Design from uploading automatically and keep the file locally until form submission
    function handleFileBeforeUpload(file: RcFile) {
        fileObjectNameRef.current = null;
        setFile(file);
        setFileList([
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

    function handleFileRemove() {
        fileObjectNameRef.current = null;
        setFile(null);
        setFileList([]);
    }

    async function upload() {
        setFileError(null);

        // In case uploaded to R2, then return the object name without resending it
        if (fileObjectNameRef.current) {
            return fileObjectNameRef.current;
        }

        if (file === null) {
            const msg = "The file is required";

            message.error(msg);
            setFileError(msg);
            return null;
        }

        if (!isSupportedFileType(file.type)) {
            const msg = `File type must be one of those ${supportedTypes().slice(0, -1).join(", ")}, or ${supportedTypes().at(-1)} file`;
            message.error(msg);

            setFileError(msg);

            return null;
        }

        setSubmittingFile(true);
        try {
            const res = await getSignedUrl(file.type);

            if (isApiError(res)) {
                console.error("Failed to get file upload URL:", res);

                const msg =
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong";

                message.error(msg);

                setFileError(msg);

                return null;
            }

            await uploadFile(res.data.url, file, res.data.contentType);

            // Cache the object name in case the called called this method again to not upload the object again to R2
            const objName = res.data.objectName;
            fileObjectNameRef.current = objName;

            return fileObjectNameRef.current;
        } catch (err) {
            console.error("Unexpected error while uploading file:", err);

            const msg = "Something went wrong. Please try again.";

            message.error(msg);

            setFileError(msg);

            return null;
        } finally {
            setSubmittingFile(false);
        }
    }

    return {
        submittingFile,
        file,
        setFile,
        handleFileRemove,
        handleFileBeforeUpload,
        fileList,
        upload,
        fileError,
    };
}
