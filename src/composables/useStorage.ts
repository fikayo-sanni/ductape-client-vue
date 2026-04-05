/**
 * Storage composables
 */

import { ref, type Ref } from 'vue';
import { useDuctape } from './useDuctape';
import { useMutation, type MutationOptions, type MutationReturn } from './useMutation';
import type {
  IStorageResult,
  IDownloadResult,
  IListFilesResult,
  ISignedUrlResult,
} from '@ductape/client';

// ============================================
// TYPES
// ============================================

export interface UploadInput {
  /** Storage tag */
  storage: string;
  /** File name with path */
  fileName: string;
  /** File data */
  data: ArrayBuffer | Blob | File | string;
  /** MIME type */
  mimeType?: string;
  /** Custom metadata */
  metadata?: Record<string, string>;
  /** Make file public */
  public?: boolean;
  /** Product tag */
  product?: string;
  /** Environment */
  env?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadOptions {
  onProgress?: (progress: UploadProgress) => void;
  onSuccess?: (result: IStorageResult) => void;
  onError?: (error: Error) => void;
}

export interface UploadReturn {
  progress: Ref<UploadProgress | null>;
  isUploading: Ref<boolean>;
  result: Ref<IStorageResult | null>;
  error: Ref<Error | null>;
  upload: (input: UploadInput) => Promise<IStorageResult>;
  cancel: () => void;
}

export interface DownloadInput {
  /** Storage tag */
  storage: string;
  /** File name with path */
  fileName: string;
  /** Product tag */
  product?: string;
  /** Environment */
  env?: string;
}

export interface StorageDeleteInput {
  /** Storage tag */
  storage: string;
  /** File name with path */
  fileName: string;
  /** Product tag */
  product?: string;
  /** Environment */
  env?: string;
}

export interface ListFilesInput {
  /** Storage tag */
  storage: string;
  /** Prefix to filter files */
  prefix?: string;
  /** Maximum number of files */
  limit?: number;
  /** Continuation token for pagination */
  cursor?: string;
  /** Product tag */
  product?: string;
  /** Environment */
  env?: string;
}

export interface SignedUrlInput {
  /** Storage tag */
  storage: string;
  /** File name with path */
  fileName: string;
  /** URL expiration in seconds */
  expiresIn?: number;
  /** Signed URL action */
  action?: 'read' | 'write';
  /** Product tag */
  product?: string;
  /** Environment */
  env?: string;
}

// ============================================
// COMPOSABLES
// ============================================

/**
 * File upload composable with progress tracking
 *
 * @example
 * ```vue
 * <script setup>
 * import { useUpload } from '@ductape/vue';
 *
 * const { progress, isUploading, upload } = useUpload({
 *   onProgress: (p) => console.log(`${p.percentage}% uploaded`)
 * });
 *
 * const handleUpload = (file: File) => {
 *   upload({ storage: 'files', fileName: `uploads/${file.name}`, data: file });
 * };
 * </script>
 * ```
 */
export function useUpload(options: UploadOptions = {}): UploadReturn {
  const { onProgress, onSuccess, onError } = options;

  const { client, isReady } = useDuctape();

  const progress = ref<UploadProgress | null>(null);
  const isUploading = ref(false);
  const result = ref<IStorageResult | null>(null);
  const error = ref<Error | null>(null);

  let abortController: AbortController | null = null;

  const upload = async (input: UploadInput): Promise<IStorageResult> => {
    if (!isReady) {
      throw new Error('Ductape client not ready');
    }

    progress.value = { loaded: 0, total: 0, percentage: 0 };
    isUploading.value = true;
    result.value = null;
    error.value = null;

    abortController = new AbortController();

    try {
      const uploadResult = await client.storage.upload(
        {
          storage: input.storage,
          fileName: input.fileName,
          data: input.data,
          mimeType: input.mimeType,
          metadata: input.metadata,
          public: input.public,
          product: input.product,
          env: input.env,
        },
        (progressEvent) => {
          progress.value = {
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage: progressEvent.percentage,
          };
          onProgress?.(progress.value);
        }
      );

      result.value = uploadResult;
      onSuccess?.(uploadResult);
      return uploadResult;
    } catch (err) {
      const uploadError = err instanceof Error ? err : new Error(String(err));
      error.value = uploadError;
      onError?.(uploadError);
      throw uploadError;
    } finally {
      isUploading.value = false;
      abortController = null;
    }
  };

  const cancel = () => {
    if (abortController) {
      abortController.abort();
    }
  };

  return {
    progress,
    isUploading,
    result,
    error,
    upload,
    cancel,
  };
}

/**
 * File download composable
 */
export function useDownload(
  options: MutationOptions<IDownloadResult, DownloadInput> = {}
): MutationReturn<IDownloadResult, DownloadInput> {
  return useMutation(
    (client, input) => client.storage.download(input),
    options
  );
}

/**
 * Storage delete composable
 */
export function useStorageDelete(
  options: MutationOptions<void, StorageDeleteInput> = {}
): MutationReturn<void, StorageDeleteInput> {
  return useMutation(
    (client, input) => client.storage.remove(input),
    options
  );
}

/**
 * List files composable
 */
export function useListFiles(
  options: MutationOptions<IListFilesResult, ListFilesInput> = {}
): MutationReturn<IListFilesResult, ListFilesInput> {
  return useMutation(
    (client, input) => client.storage.listFiles(input),
    options
  );
}

/**
 * Signed URL composable
 */
export function useSignedUrl(
  options: MutationOptions<ISignedUrlResult, SignedUrlInput> = {}
): MutationReturn<ISignedUrlResult, SignedUrlInput> {
  return useMutation(
    (client, input) => client.storage.getSignedUrl(input),
    options
  );
}
