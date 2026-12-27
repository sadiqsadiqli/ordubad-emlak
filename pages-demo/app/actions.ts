// Statik demoda server yoxdur. Forma demo rejimində bu funksiyanı çağırmır.
export type SaveResult = { ok: true; id: string } | { ok: false; message: string; errors?: Record<string, string> }
export async function saveListing(_id: string | null, _input: unknown, _images: string[]): Promise<SaveResult> {
  return { ok: false, message: 'Bu, demo saytdır. Elan göndərilmir.' }
}
