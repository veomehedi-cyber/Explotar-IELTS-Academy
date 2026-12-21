import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { PdfImporter } from "@/components/admin/pdf-importer";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
// Automatic answers (Gemini) can take ~30 s.
export const maxDuration = 60;
export const metadata = { title: "Import a Reading PDF | Admin" };

export default async function ImportPdfPage() {
  await requireAdmin("/admin/mock-test/import");
  return (
    <>
      <MockAdminTabs />
      <h1 className="text-2xl font-bold">Import a Reading test from PDF</h1>
      <p className="mb-5 mt-1 max-w-3xl text-sm text-slate-600">
        Upload a PDF with Reading passages and questions. The website finds each passage, every question group, the question types and the options.
        Check the preview, add the answers, then save — the passages become practice sets and, if you like, a sectional Reading mock test.
      </p>
      <PdfImporter />
    </>
  );
}
