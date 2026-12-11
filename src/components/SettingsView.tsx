import { useState, type FormEvent } from 'react';
import JSZip from 'jszip';
import { Save, Shield, Database } from 'lucide-react';
import { api, bundledJavaFiles } from '../api/client';
import type { Member } from '../types/bookverse';

interface SettingsViewProps {
  currentMember: Member;
  onMemberUpdated: (m: Member) => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export function SettingsView({ currentMember, onMemberUpdated, onToast }: SettingsViewProps) {
  const [fullName, setFullName] = useState(currentMember.fullName);
  const [phone, setPhone] = useState(currentMember.phone);
  const [bio, setBio] = useState(currentMember.bio);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    try {
      const updated = await api.updateMember(currentMember.memberId, {
        fullName,
        email: currentMember.email,
        phone,
        role: currentMember.role,
        membershipStatus: currentMember.membershipStatus,
        membershipDate: currentMember.membershipDate,
        bio,
      });
      onMemberUpdated(updated);
      onToast('Profile preferences saved.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Profile update failed', true);
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    try {
      await api.changePassword({
        memberId: currentMember.memberId,
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      onToast('Password updated securely.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Password change failed', true);
    }
  }

  async function handleDownloadZip() {
    try {
      const res = await fetch('/api/download-project');
      if (res.ok && (res.headers.get('content-type') || '').includes('application/zip')) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'BookVerse-JavaFX-MySQL.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }
    } catch {
      // fallback to bundled client ZIP
    }
    const zip = new JSZip();
    const root = zip.folder('BookVerse');
    for (const [key, content] of Object.entries(bundledJavaFiles)) {
      root?.file(key.replace(/^\/BookVerse\//, ''), content);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BookVerse-JavaFX-MySQL.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#F5F0E8]">Settings</h1>
        <p className="mt-1 text-sm text-[#A6AFB9]">
          Manage your profile, account security, and local MySQL / JavaFX execution setup.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
        >
          <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Reader Profile</h2>
          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Email (Account Identifier)</label>
            <input
              type="email"
              disabled
              value={currentMember.email}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#151C26] border border-white/[0.08] text-[#A6AFB9]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#A6AFB9] mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] inline-flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Profile</span>
          </button>
        </form>

        <div className="space-y-6">
          <form
            onSubmit={handlePasswordChange}
            className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-4"
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#E7A65B]" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">Change Password</h2>
            </div>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password (min. 6 characters)"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] focus:outline-none focus:border-[#E7A65B]"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#151C26] border border-[#E7A65B]/50 text-[#E7A65B] hover:bg-[#E7A65B] hover:text-[#0D1117] transition-colors"
            >
              Update Password
            </button>
          </form>

          <div className="p-6 rounded-xl bg-[#1B2532] border border-white/[0.08] space-y-3">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#91B7A4]" />
              <h2 className="font-serif text-xl font-semibold text-[#F5F0E8]">
                Desktop JavaFX + MySQL Setup
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#A6AFB9]">
              To run the Java 17 desktop client locally with MySQL 8:
            </p>
            <pre className="p-3 rounded-lg bg-[#0D1117] border border-white/[0.08] text-[11px] font-mono text-[#F5F0E8] overflow-x-auto">
{`mysql -u root -p < BookVerse/database/schema.sql
cd BookVerse
mvn clean javafx:run`}
            </pre>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-block text-xs font-medium text-[#E7A65B] hover:underline"
            >
              Download full BookVerse Maven project (.zip)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
