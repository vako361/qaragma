"use client";

import { useState } from "react";

const roles = ["სტუდენტი", "ლექტორი", "ენის მოყვარული"];

export function RoleSelector() {
  const [role, setRole] = useState(roles[0]);

  return (
    <div className="role-selector">
      <span id="role-label">აირჩიე შენი როლი</span>
      <div className="role-pills" role="group" aria-labelledby="role-label">
        {roles.map((item) => (
          <button key={item} type="button" aria-pressed={role === item} onClick={() => setRole(item)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
