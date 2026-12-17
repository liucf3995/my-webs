import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { applyBackup, exportBackup, exportSessionsCsv, parseBackup } from "@/lib/backup";

export function DataBackupCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const handleImport = async (file: File) => {
    try {
      const backup = parseBackup(await file.text());
      const confirmed = window.confirm(
        `将用 ${new Date(backup.exportedAt).toLocaleString()} 的备份覆盖当前待办、设置和专注记录。继续吗？`,
      );
      if (!confirmed) return;
      applyBackup(backup);
      setMessage(`已恢复 ${backup.todos.length} 条待办、${backup.sessions.length} 条专注记录。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "导入失败");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">数据备份</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={exportBackup}>
            <Download className="mr-1.5 h-4 w-4" />
            导出 JSON
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
            <Upload className="mr-1.5 h-4 w-4" />
            导入 JSON
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportSessionsCsv}>
            <FileSpreadsheet className="mr-1.5 h-4 w-4" />
            导出 CSV
          </Button>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleImport(file);
          }}
        />
        {message && <p className="text-xs text-muted-foreground">{message}</p>}
      </CardContent>
    </Card>
  );
}
