export { validatePresentation, validateImage, MAX_PRESENTATION_BYTES } from '../../supabase/functions/_shared/files';
export async function headBytes(file: Blob, n = 65536): Promise<Uint8Array> { return new Uint8Array(await file.slice(0, n).arrayBuffer()); }
