import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download, FileCode2, Copy, Check } from 'lucide-react';
import { api, bundledJavaFiles } from '../api/client';
import { localStore } from '../api/localStore';
import type { DashboardPayload, Meeting } from '../types/bookverse';

interface ReportsViewProps {
  dashboard: DashboardPayload | null;
  meetings: Meeting[];
  onToast: (msg: string, isError?: boolean) => void;
}

export function ReportsView({ dashboard, meetings, onToast }: ReportsViewProps) {
  const [files, setFiles] = useState<{ relativePath: string; size: number }[]>([]);
  const [activePath, setActivePath] = useState<string>('');
  const [fileContent, setFileContent] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .getProjectFiles()
      .then((list) => {
        setFiles(list);
        const preferred =
          list.find((f) => f.relativePath.includes('DiscussionLinkedList.java')) ?? list[0];
        if (preferred) {
          openFile(preferred.relativePath);
        }
      })
      .catch(() => {});
  }, []);

  async function openFile(relPath: string) {
    setActivePath(relPath);
    try {
      const res = await api.getProjectFile(relPath);
      setFileContent(res.content);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Unable to read source file', true);
    }
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(fileContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleDownloadCsv() {
    try {
      const res = await fetch('/api/reports/csv');
      if (res.ok && (res.headers.get('content-type') || '').includes('text/csv')) {
        const blob = await res.blob();
        triggerDownload(blob, 'bookverse-report.csv');
        return;
      }
    } catch {
      // fallback
    }
    triggerDownload(new Blob([localStore.exportCsv()], { type: 'text/csv;charset=utf-8' }), 'bookverse-report.csv');
  }

  async function handleDownloadZip() {
    try {
      const res = await fetch('/api/download-project');
      if (res.ok && (res.headers.get('content-type') || '').includes('application/zip')) {
        const blob = await res.blob();
        triggerDownload(blob, 'BookVerse-JavaFX-MySQL.zip');
        return;
      }
    } catch {
      // fallback
    }
    const zip = new JSZip();
    const root = zip.folder('BookVerse');
    for (const [key, content] of Object.entries(bundledJavaFiles)) {
      root?.file(key.replace(/^\/BookVerse\//, ''), content);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    triggerDownload(blob, 'BookVerse-JavaFX-MySQL.zip');
  }

  function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">
            Reports &amp; JavaFX Source Archive
          </h1>
          <p className="mt-1 text-sm text-[#A6AFB9]">
            Export community analytics CSV or inspect &amp; download the full Java 17 / JavaFX / MySQL Maven project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-[#1B2532] border border-white/[0.12] text-[#F5F0E8] hover:border-[#E7A65B] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Analytics CSV</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download JavaFX Maven ZIP</span>
          </button>
        </div>
      </div>

      {/* Attendance & Participation Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Meeting Attendance Breakdown</h2>
          <div className="space-y-3">
            {meetings.map((m) => {
              const total = m.attendees.length;
              const attended = m.attendees.filter((a) => a.attended).length;
              const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
              return (
                <div key={m.meetingId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#F5F0E8] truncate pr-4">{m.meetingTitle}</span>
                    <span className="font-mono tabular-nums text-[#A6AFB9] shrink-0">
                      {attended}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#0D1117] overflow-hidden">
                    <div className="h-full rounded-full bg-[#91B7A4]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Most Active Members</h2>
          <div className="divide-y divide-white/[0.06]">
            {(dashboard?.mostActiveMembers ?? []).map((mem, idx) => (
              <div key={mem.memberId} className="py-2.5 flex items-center justify-between text-sm">
                <span className="text-[#F5F0E8]">
                  {idx + 1}. {mem.fullName}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#E7A65B]">
                  {mem.score} engagement pts
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Complete Java 17 + JavaFX + FXML + MySQL Source Inspector */}
      <div className="rounded-xl bg-[#1B2532] border border-white/[0.08] overflow-hidden">
        <div className="px-6 py-4 bg-[#151C26] border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 text-[#E7A65B]" />
            <h2 className="font-serif text-lg font-semibold text-[#F5F0E8]">
              Java 17 · JavaFX · FXML · JDBC · MySQL Source Explorer ({files.length} files)
            </h2>
          </div>
          {activePath && (
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs rounded-lg bg-[#1B2532] border border-white/[0.1] text-[#F5F0E8] hover:border-[#E7A65B] inline-flex items-center gap-1.5 w-fit"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#91B7A4]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy File'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/[0.08] max-h-[460px] overflow-y-auto p-3 space-y-1 bg-[#151C26]/50">
            {files.map((f) => (
              <button
                key={f.relativePath}
                type="button"
                onClick={() => openFile(f.relativePath)}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-mono truncate transition-colors ${
                  activePath === f.relativePath
                    ? 'bg-[#E7A65B]/15 text-[#E7A65B]'
                    : 'text-[#A6AFB9] hover:text-[#F5F0E8] hover:bg-white/[0.04]'
                }`}
              >
                {f.relativePath}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-[#0D1117] p-5 max-h-[460px] overflow-auto">
            <p className="text-xs font-mono text-[#91B7A4] mb-3">{activePath}</p>
            <pre className="text-xs font-mono leading-relaxed text-[#F5F0E8]/90 whitespace-pre">
              {fileContent}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
