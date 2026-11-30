"use client";
import { track } from "@/lib/track";
import { useState } from "react";

export type CourseItem = { id: number; title: string; html: string };

export default function Courses({ items }: { items: CourseItem[] }) {
  const [open, setOpen] = useState<number>(items[0]?.id ?? -1);
  return (
    <div className="acc">
      {items.map((c) => {
        const isOpen = open === c.id;
        return (
          <div className="acc-item" key={c.id}>
            <button type="button" className="acc-btn" aria-expanded={isOpen} onClick={() => { if (!isOpen) track("course_open", { course: c.title }); setOpen(isOpen ? -1 : c.id); }}>
              <span>{c.title}</span>
              <span className="m">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && <div className="acc-body" dangerouslySetInnerHTML={{ __html: c.html }} />}
          </div>
        );
      })}
    </div>
  );
}
