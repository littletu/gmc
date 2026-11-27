"use client";
import { useState } from "react";
import type { Course } from "@/lib/types";

export default function Courses({ items }: { items: Course[] }) {
  const [open, setOpen] = useState<number>(items[0]?.id ?? -1);
  return (
    <div className="acc">
      {items.map((c) => {
        const isOpen = open === c.id;
        return (
          <div className="acc-item" key={c.id}>
            <button type="button" className="acc-btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : c.id)}>
              <span>{c.title}</span>
              <span className="m">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && <div className="acc-body">{c.description}</div>}
          </div>
        );
      })}
    </div>
  );
}
