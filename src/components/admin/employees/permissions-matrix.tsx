"use client";

import { useMemo, useState } from "react";
import type { Permission, PermissionCode, Role } from "@/features/admin/types";

export function PermissionsMatrix({ roles, permissions }: { roles: ReadonlyArray<Role>; permissions: ReadonlyArray<Permission> }) {
  const editableRoles = roles.filter((role) => role.code !== "OWNER");
  const [selectedRoleId, setSelectedRoleId] = useState(editableRoles[0]?.id ?? roles[0]?.id ?? "");
  const selectedRole = roles.find((role) => role.id === selectedRoleId) ?? roles[0];
  const [localPermissions, setLocalPermissions] = useState<Record<string, PermissionCode[]>>(() => Object.fromEntries(roles.map((role) => [role.id, [...role.permissions]])));
  const [notice, setNotice] = useState("");
  const grouped = useMemo(() => {
    const groups = new Map<string, Permission[]>();
    permissions.forEach((permission) => groups.set(permission.module, [...(groups.get(permission.module) ?? []), permission]));
    return groups;
  }, [permissions]);
  const owner = selectedRole?.code === "OWNER";

  function toggle(permission: PermissionCode) {
    if (!selectedRole || owner) return;
    setLocalPermissions((current) => {
      const rolePermissions = current[selectedRole.id] ?? [];
      const next = rolePermissions.includes(permission) ? rolePermissions.filter((code) => code !== permission) : [...rolePermissions, permission];
      return { ...current, [selectedRole.id]: next };
    });
    setNotice("Permissão alterada apenas nesta visualização.");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border border-admin-border bg-admin-surface-muted p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold text-admin-text sm:flex-row sm:items-center">
          Cargo
          <select className="min-h-11 max-w-full rounded-lg border border-admin-border bg-admin-surface px-3" value={selectedRole?.id ?? ""} onChange={(event) => { setSelectedRoleId(event.target.value); setNotice(""); }}>
            {roles.map((role) => <option value={role.id} key={role.id}>{role.name}</option>)}
          </select>
        </label>
        <p className="text-sm text-admin-muted">{selectedRole?.description}</p>
      </div>
      {owner && <div role="note" className="rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success"><strong>OWNER possui acesso total.</strong> As permissões desse cargo de sistema não podem ser removidas.</div>}
      {notice && <div role="status" className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">{notice}</div>}
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from(grouped.entries()).map(([module, modulePermissions]) => (
          <fieldset key={module} className="rounded-xl border border-admin-border bg-admin-surface p-4">
            <legend className="px-1 font-semibold text-admin-text">{module}</legend>
            <div className="mt-2 space-y-2">
              {modulePermissions.map((permission) => {
                const checked = owner || (selectedRole ? (localPermissions[selectedRole.id] ?? []).includes(permission.code) : false);
                return (
                  <label key={permission.code} className={`flex min-h-14 gap-3 rounded-lg border border-admin-border p-3 ${owner ? "cursor-not-allowed bg-admin-surface-muted" : "cursor-pointer hover:border-warning/30"}`}>
                    <input type="checkbox" className="mt-1 h-4 w-4 accent-primary" checked={checked} disabled={owner} onChange={() => toggle(permission.code)} />
                    <span className="min-w-0"><strong className="block text-sm text-admin-text">{permission.label}</strong><code className="mt-0.5 block break-all text-xs text-warning">{permission.code}</code><small className="mt-1 block leading-5 text-admin-muted">{permission.description}</small></span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <p className="text-xs leading-5 text-admin-muted">Esta matriz demonstra a interface RBAC. A autorização real deverá ser validada no servidor após a implementação de autenticação.</p>
    </div>
  );
}
