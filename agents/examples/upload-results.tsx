import { UploadResults } from "@/components/upload-results"

// What happened to each file: added, added with warnings, or failed, with the one action that fixes it.
export function CvUploads({ retry }: { retry: (id: string) => void }) {
  return (
    <UploadResults
      label="CVs uploaded"
      items={[
        { id: "1", name: "Lina Haddad", file: "lina-haddad.pdf", status: "added" },
        { id: "2", name: "scan-0412.pdf", file: "scan-0412.pdf", status: "failed", message: "The file is a scan with no text to read." },
      ]}
      onAction={(item) => retry(item.id)}
    />
  )
}
